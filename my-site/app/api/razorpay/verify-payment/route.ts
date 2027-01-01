
import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayConfig } from "@/lib/razorpay/config";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type RazorpayPaymentResponse = {
  id?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
  status?: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      orderId,
      registrationRequestId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body ?? {};

    if (
      typeof orderId !== "string" ||
      !UUID_REGEX.test(orderId) ||
      typeof registrationRequestId !== "string" ||
      !UUID_REGEX.test(registrationRequestId) ||
      typeof razorpay_order_id !== "string" ||
      !/^order_[a-zA-Z0-9]+$/.test(razorpay_order_id) ||
      typeof razorpay_payment_id !== "string" ||
      !/^pay_[a-zA-Z0-9]+$/.test(razorpay_payment_id) ||
      typeof razorpay_signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid payment verification details." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Find the exact registration order before selecting credentials.
    const { data: order, error: orderError } = await admin
      .from("package_orders")
      .select(
        "id, final_price, payment_status, payment_mode, razorpay_order_id, registration_request_id"
      )
      .eq("id", orderId)
      .eq("registration_request_id", registrationRequestId)
      .maybeSingle();

    if (orderError) {
      console.error("Payment order lookup failed:", orderError.message);

      return NextResponse.json(
        { success: false, message: "Unable to verify registration order." },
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
      order.payment_mode !== "razorpay_test" &&
      order.payment_mode !== "razorpay"
    ) {
      return NextResponse.json(
        { success: false, message: "This order is not eligible for Razorpay verification." },
        { status: 400 }
      );
    }

    if (order.razorpay_order_id !== razorpay_order_id) {
      return NextResponse.json(
        { success: false, message: "Payment does not match this order." },
        { status: 400 }
      );
    }

    if (
      order.payment_status !== "pending" &&
      order.payment_status !== "paid"
    ) {
      return NextResponse.json(
        { success: false, message: "This order cannot be verified." },
        { status: 400 }
      );
    }

    // Use the credentials belonging to this order.
    // Existing Test Mode orders remain on Test Mode credentials.
    const mode = order.payment_mode === "razorpay_test" ? "test" : "live";
    const razorpayConfig = getRazorpayConfig(mode);
    const { keyId, keySecret, paymentMode } = razorpayConfig;
    const isDemo = mode === "test";

    // Verify the Checkout signature on the server.
    const expectedSignature = createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return NextResponse.json(
        { success: false, message: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const rupeeAmount = Number(order.final_price);
    const expectedAmount = rupeeAmount * 100;

    if (
      !Number.isSafeInteger(rupeeAmount) ||
      rupeeAmount <= 0 ||
      !Number.isSafeInteger(expectedAmount)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order amount." },
        { status: 400 }
      );
    }

    // Confirm the payment directly with the matching Razorpay account.
    const authorization = Buffer.from(
      `${keyId}:${keySecret}`
    ).toString("base64");

    const razorpayResponse = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(
        razorpay_payment_id
      )}`,
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${authorization}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!razorpayResponse.ok) {
      console.error(
        "Razorpay payment lookup failed with status:",
        razorpayResponse.status
      );

      return NextResponse.json(
        { success: false, message: "Unable to confirm payment with Razorpay." },
        { status: 502 }
      );
    }

    const payment =
      (await razorpayResponse.json()) as RazorpayPaymentResponse;

    if (
      payment.id !== razorpay_payment_id ||
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== expectedAmount ||
      payment.currency !== "INR"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Razorpay could not confirm this payment.",
        },
        { status: 400 }
      );
    }

    // Check the existing payment record before changing its status.
    const { data: paymentRecord, error: paymentLookupError } = await admin
      .from("payments")
      .select(
        "id, amount, payment_status, razorpay_payment_id, razorpay_order_id"
      )
      .eq("order_id", orderId)
      .maybeSingle();

    if (paymentLookupError || !paymentRecord) {
      console.error(
        "Registration payment record lookup failed:",
        paymentLookupError?.message ?? "Payment record not found."
      );

      return NextResponse.json(
        { success: false, message: "Registration payment record not found." },
        { status: 500 }
      );
    }

    if (
      Number(paymentRecord.amount) !== rupeeAmount ||
      paymentRecord.razorpay_order_id !== razorpay_order_id
    ) {
      return NextResponse.json(
        { success: false, message: "Payment record does not match this order." },
        { status: 400 }
      );
    }

    // Do not allow a different payment to replace an already-paid record.
    if (paymentRecord.payment_status === "paid") {
      if (paymentRecord.razorpay_payment_id !== razorpay_payment_id) {
        return NextResponse.json(
          { success: false, message: "This order has already been paid." },
          { status: 409 }
        );
      }
    } else if (paymentRecord.payment_status === "pending") {
      const { data: updatedPayment, error: updatePaymentError } = await admin
        .from("payments")
        .update({
          payment_status: "paid",
          payment_method: paymentMode,
          is_demo: isDemo,
          transaction_reference: razorpay_payment_id,
          razorpay_order_id,
          razorpay_payment_id,
        })
        .eq("id", paymentRecord.id)
        .eq("payment_status", "pending")
        .select("id")
        .maybeSingle();

      if (updatePaymentError) {
        console.error(
          "Payment record update failed:",
          updatePaymentError.message
        );

        return NextResponse.json(
          { success: false, message: "Unable to update payment record." },
          { status: 500 }
        );
      }

      if (!updatedPayment) {
        // Another request may have completed verification at the same time.
        const { data: latestPayment, error: latestPaymentError } = await admin
          .from("payments")
          .select("payment_status, razorpay_payment_id")
          .eq("id", paymentRecord.id)
          .maybeSingle();

        if (
          latestPaymentError ||
          latestPayment?.payment_status !== "paid" ||
          latestPayment.razorpay_payment_id !== razorpay_payment_id
        ) {
          return NextResponse.json(
            { success: false, message: "Payment record could not be confirmed." },
            { status: 409 }
          );
        }
      }
    } else {
      return NextResponse.json(
        { success: false, message: "Payment record is not pending." },
        { status: 409 }
      );
    }

    // Mark the registration order paid only after Razorpay confirmation.
    if (order.payment_status === "pending") {
      const { data: updatedOrder, error: updateOrderError } = await admin
        .from("package_orders")
        .update({ payment_status: "paid" })
        .eq("id", orderId)
        .eq("registration_request_id", registrationRequestId)
        .eq("payment_status", "pending")
        .select("id")
        .maybeSingle();

      if (updateOrderError) {
        console.error(
          "Registration order update failed:",
          updateOrderError.message
        );

        return NextResponse.json(
          { success: false, message: "Unable to update registration status." },
          { status: 500 }
        );
      }

      if (!updatedOrder) {
        const { data: latestOrder, error: latestOrderError } = await admin
          .from("package_orders")
          .select("payment_status")
          .eq("id", orderId)
          .eq("registration_request_id", registrationRequestId)
          .maybeSingle();

        if (latestOrderError || latestOrder?.payment_status !== "paid") {
          return NextResponse.json(
            { success: false, message: "Registration payment could not be confirmed." },
            { status: 409 }
          );
        }
      }
    }

    return NextResponse.json({
      success: true,
      paymentStatus: "paid",
      message: "Payment verified successfully.",
    });
  } catch (error) {
    console.error(
      "Payment verification error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      { success: false, message: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
