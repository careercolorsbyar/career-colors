
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";


const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type RazorpayOrderResponse = {
  id?: string;
  amount?: number;
  currency?: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const orderId = body?.orderId;
    const registrationRequestId = body?.registrationRequestId;

    if (
      typeof orderId !== "string" ||
      !UUID_REGEX.test(orderId) ||
      typeof registrationRequestId !== "string" ||
      !UUID_REGEX.test(registrationRequestId)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order information." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const { data: order, error: orderError } = await admin
      .from("package_orders")
      .select(
        "id, order_reference, student_id, package_name, final_price, payment_status, payment_mode, razorpay_order_id, registration_request_id"
      )
      .eq("id", orderId)
      .eq("registration_request_id", registrationRequestId)
      .maybeSingle();

    if (orderError) {
      console.error("Registration order lookup failed:", orderError.message);
      return NextResponse.json(
        { success: false, message: "Unable to prepare payment." },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Registration order not found." },
        { status: 404 }
      );
    }

    if (
      order.payment_status !== "pending" ||
      order.payment_mode !== "razorpay_test"
    ) {
      return NextResponse.json(
        { success: false, message: "This order is not eligible for payment." },
        { status: 400 }
      );
    }

    const rupeeAmount = Number(order.final_price);

    if (!Number.isSafeInteger(rupeeAmount) || rupeeAmount <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid payment amount." },
        { status: 400 }
      );
    }

    const amount = rupeeAmount * 100;

    if (!Number.isSafeInteger(amount)) {
      return NextResponse.json(
        { success: false, message: "Invalid payment amount." },
        { status: 400 }
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keyId.startsWith("rzp_test_") || !keySecret) {
      console.error("Razorpay Test Mode server configuration is incomplete.");
      return NextResponse.json(
        { success: false, message: "Payment service is not configured." },
        { status: 503 }
      );
    }

    const updatePaymentRecord = async (razorpayOrderId: string) => {
      const { data, error } = await admin
        .from("payments")
        .update({
          razorpay_order_id: razorpayOrderId,
          payment_method: "razorpay_test",
          is_demo: true,
        })
        .eq("order_id", orderId)
        .select("id")
        .maybeSingle();

      if (error || !data) {
        console.error(
          "Payment record update failed:",
          error?.message ?? "No payment record found."
        );
        return false;
      }

      return true;
    };

    // Reuse an order already created for this registration.
    if (order.razorpay_order_id) {
      const updated = await updatePaymentRecord(order.razorpay_order_id);

      if (!updated) {
        return NextResponse.json(
          { success: false, message: "Unable to prepare payment." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        keyId,
        razorpayOrderId: order.razorpay_order_id,
        amount,
        currency: "INR",
        orderReference: order.order_reference,
      });
    }

    const authorization = Buffer.from(
      `${keyId}:${keySecret}`
    ).toString("base64");

    const razorpayResponse = await fetch(
      "https://api.razorpay.com/v1/orders",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${authorization}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          currency: "INR",
          receipt: order.order_reference,
          notes: {
            internal_order_id: order.id,
            student_id: order.student_id,
          },
        }),
        cache: "no-store",
      }
    );

    if (!razorpayResponse.ok) {
      console.error(
        "Razorpay order creation failed with status:",
        razorpayResponse.status
      );

      return NextResponse.json(
        { success: false, message: "Unable to create payment order." },
        { status: 502 }
      );
    }

    const razorpayOrder =
      (await razorpayResponse.json()) as RazorpayOrderResponse;

    if (
      typeof razorpayOrder.id !== "string" ||
      razorpayOrder.amount !== amount ||
      razorpayOrder.currency !== "INR"
    ) {
      console.error("Razorpay returned an invalid order response.");

      return NextResponse.json(
        { success: false, message: "Invalid payment service response." },
        { status: 502 }
      );
    }

    // Store the Razorpay order ID only if another request has not stored one.
    const { data: savedOrder, error: saveError } = await admin
      .from("package_orders")
      .update({
        razorpay_order_id: razorpayOrder.id,
        payment_mode: "razorpay_test",
      })
      .eq("id", orderId)
      .eq("registration_request_id", registrationRequestId)
      .is("razorpay_order_id", null)
      .select("razorpay_order_id")
      .maybeSingle();

    if (saveError) {
      console.error("Could not save Razorpay order ID:", saveError.message);

      return NextResponse.json(
        { success: false, message: "Unable to save payment order." },
        { status: 500 }
      );
    }

    let finalRazorpayOrderId = savedOrder?.razorpay_order_id;

    // Another request may have won the race. Always use the stored ID.
    if (!finalRazorpayOrderId) {
      const { data: latestOrder, error: latestError } = await admin
        .from("package_orders")
        .select("razorpay_order_id")
        .eq("id", orderId)
        .eq("registration_request_id", registrationRequestId)
        .maybeSingle();

      if (latestError || !latestOrder?.razorpay_order_id) {
        console.error(
          "Could not retrieve saved Razorpay order ID:",
          latestError?.message ?? "Order ID missing."
        );

        return NextResponse.json(
          { success: false, message: "Unable to retrieve payment order." },
          { status: 500 }
        );
      }

      finalRazorpayOrderId = latestOrder.razorpay_order_id;
    }

    const updated = await updatePaymentRecord(finalRazorpayOrderId);

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Unable to prepare payment." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      keyId,
      razorpayOrderId: finalRazorpayOrderId,
      amount,
      currency: "INR",
      orderReference: order.order_reference,
    });
  } catch (error) {
    console.error(
      "Create payment order error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      { success: false, message: "Unable to prepare payment." },
      { status: 500 }
    );
  }
}
