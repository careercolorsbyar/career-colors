
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveRazorpayConfig } from "@/lib/razorpay/config";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const serviceId =
      typeof body?.serviceId === "string" ? body.serviceId.trim() : "";
    const quantity = Number(body?.quantity);

    if (!serviceId) {
      return NextResponse.json(
        { error: "Invalid service." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const adminClient = createAdminClient();

    const { data: account } = await adminClient
      .from("student_accounts")
      .select("student_id,is_active")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (!account?.is_active) {
      return NextResponse.json(
        { error: "Student account is unavailable." },
        { status: 403 }
      );
    }

    const [{ data: permission }, { data: service }] = await Promise.all([
      adminClient
        .from("additional_service_access")
        .select("is_granted")
        .eq("student_id", account.student_id)
        .eq("service_id", serviceId)
        .maybeSingle(),
      adminClient
        .from("additional_services")
        .select("id,slug,name,price,currency,is_available,follow_up_packages")
        .eq("id", serviceId)
        .maybeSingle(),
    ]);

    if (permission?.is_granted !== true || !service?.is_available) {
      return NextResponse.json(
        { error: "Purchase permission is not granted." },
        { status: 403 }
      );
    }

    const isFollowUp = service.slug === "follow-up-session";
    const isPsychometric = service.slug === "psychometric-analysis";

    let totalAmount = Number(service.price);
    let selectedQuantity = 1;

    if (isFollowUp) {
      const packages = (
        Array.isArray(service.follow_up_packages)
          ? service.follow_up_packages
          : []
      ).map(
        (item: {
          id?: string;
          quantity: number;
          price: number;
          is_enabled?: boolean;
        }) => ({
          id: item.id || `follow-up-${item.quantity}`,
          quantity: item.quantity,
          price: item.price,
          is_enabled: item.is_enabled !== false,
        })
      );

      const selected = packages.find(
        (item: { quantity: number; is_enabled: boolean }) =>
          item.quantity === quantity && item.is_enabled === true
      ) as
        | {
            id: string;
            quantity: number;
            price: number;
            is_enabled: boolean;
          }
        | undefined;

      if (!selected) {
        return NextResponse.json(
          {
            error:
              "Selected Follow-up Session option is unavailable. Please return and select an available option.",
          },
          { status: 400 }
        );
      }

      if (
        !Number.isInteger(selected.quantity) ||
        selected.quantity <= 0 ||
        !Number.isFinite(selected.price) ||
        selected.price < 0
      ) {
        return NextResponse.json(
          { error: "Invalid package configuration." },
          { status: 400 }
        );
      }

      totalAmount = Number(selected.price);
      selectedQuantity = selected.quantity;
    } else if (!isPsychometric) {
      return NextResponse.json(
        { error: "Invalid service." },
        { status: 400 }
      );
    }

    if (
      !Number.isSafeInteger(totalAmount) ||
      totalAmount <= 0 ||
      !Number.isSafeInteger(totalAmount * 100)
    ) {
      return NextResponse.json(
        { error: "Invalid payment amount." },
        { status: 400 }
      );
    }

    if (isPsychometric) {
      const { data: existingPurchase, error: existingPurchaseError } =
        await adminClient
          .from("additional_service_purchases")
          .select("id")
          .eq("student_id", account.student_id)
          .eq("service_id", service.id)
          .in("payment_status", [
            "captured",
            "paid",
            "succeeded",
            "successful",
            "completed",
          ])
          .limit(1)
          .maybeSingle();

      if (existingPurchaseError) {
        console.error(
          "Existing psychometric purchase lookup failed:",
          existingPurchaseError.message
        );

        return NextResponse.json(
          { error: "Unable to verify existing purchases." },
          { status: 500 }
        );
      }

      if (existingPurchase) {
        return NextResponse.json(
          {
            error:
              "Psychometric Test Analysis can only be purchased once.",
          },
          { status: 409 }
        );
      }
    }

    // Select credentials for new purchases only.
    const razorpayConfig = getActiveRazorpayConfig();
    const { keyId, keySecret, mode } = razorpayConfig;

    const currency = service.currency || "INR";

    const razorpayResponse = await fetch(
      "https://api.razorpay.com/v1/orders",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(
            `${keyId}:${keySecret}`
          ).toString("base64")}`,
        },
        body: JSON.stringify({
          amount: totalAmount * 100,
          currency,
          receipt: `as-${account.student_id}-${service.id}`.slice(0, 40),
        }),
        cache: "no-store",
      }
    );

    if (!razorpayResponse.ok) {
      console.error(
        "Additional-service Razorpay order creation failed:",
        razorpayResponse.status
      );

      return NextResponse.json(
        { error: "Razorpay order creation failed." },
        { status: 502 }
      );
    }

    const order = await razorpayResponse.json();

    if (
      typeof order.id !== "string" ||
      !/^order_[a-zA-Z0-9]+$/.test(order.id) ||
      order.amount !== totalAmount * 100 ||
      order.currency !== currency
    ) {
      console.error(
        "Razorpay returned an invalid additional-service order."
      );

      return NextResponse.json(
        { error: "Invalid Razorpay order response." },
        { status: 502 }
      );
    }

    const { error: purchaseError } = await adminClient
      .from("additional_service_purchases")
      .insert({
        student_id: account.student_id,
        service_id: service.id,
        amount: totalAmount,
        currency,
        payment_mode: "razorpay",
        provider_mode: mode,
        payment_status: "pending",
        provider_reference: order.id,
        purchase_snapshot: {
          service_id: service.id,
          service_name: service.name,
          price: Number(service.price),
          quantity: isFollowUp ? selectedQuantity : 1,
          total_amount: totalAmount,
          currency,
        },
        access_status: "locked",
      });

    if (purchaseError) {
      console.error(
        "Additional-service purchase record creation failed:",
        purchaseError.message
      );

      return NextResponse.json(
        { error: "Could not create purchase initiation record." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      keyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      serviceName: service.name,
    });
  } catch (error) {
    console.error(
      "Additional-service purchase initiation error:",
      error instanceof Error ? error.message : "Unknown error."
    );

    return NextResponse.json(
      { error: "Unable to initiate additional-service payment." },
      { status: 500 }
    );
  }
}
