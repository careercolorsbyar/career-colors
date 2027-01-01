
import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayConfig } from "@/lib/razorpay/config";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  const paymentId =
    typeof body?.razorpay_payment_id === "string"
      ? body.razorpay_payment_id
      : "";

  const orderId =
    typeof body?.razorpay_order_id === "string"
      ? body.razorpay_order_id
      : "";

  const signature =
    typeof body?.razorpay_signature === "string"
      ? body.razorpay_signature
      : "";

  if (
    !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
    !/^order_[a-zA-Z0-9]+$/.test(orderId) ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return NextResponse.json(
      { error: "Invalid payment response." },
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

  const { data: account, error: accountError } = await adminClient
    .from("student_accounts")
    .select("student_id,is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (accountError) {
    console.error("Student account lookup failed:", accountError);

    return NextResponse.json(
      { error: "Could not verify student account." },
      { status: 500 }
    );
  }

  if (!account?.is_active) {
    return NextResponse.json(
      { error: "Student account is unavailable." },
      { status: 403 }
    );
  }

  const { data: purchase, error: purchaseError } = await adminClient
    .from("additional_service_purchases")
    .select(
      "id,student_id,service_id,amount,currency,payment_status,provider_mode,razorpay_payment_id"
    )
    .eq("provider_reference", orderId)
    .maybeSingle();

  if (purchaseError) {
    console.error("Additional service purchase lookup failed:", purchaseError);

    return NextResponse.json(
      { error: "Could not verify purchase order." },
      { status: 500 }
    );
  }

  if (!purchase || purchase.student_id !== account.student_id) {
    return NextResponse.json(
      { error: "Purchase order does not belong to this student." },
      { status: 400 }
    );
  }

  if (
    purchase.provider_mode !== "test" &&
    purchase.provider_mode !== "live"
  ) {
    return NextResponse.json(
      { error: "Purchase payment mode is invalid." },
      { status: 400 }
    );
  }

  if (
    purchase.payment_status?.toLowerCase() !== "pending" &&
    purchase.payment_status?.toLowerCase() !== "paid"
  ) {
    return NextResponse.json(
      { error: "This purchase is not awaiting payment." },
      { status: 400 }
    );
  }

  let razorpayConfig;

  try {
    razorpayConfig = getRazorpayConfig(purchase.provider_mode);
  } catch (error) {
    console.error("Razorpay configuration error:", error);

    return NextResponse.json(
      { error: "Razorpay is not configured for this payment." },
      { status: 503 }
    );
  }

  const expectedSignature = createHmac(
    "sha256",
    razorpayConfig.keySecret
  )
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const signatureBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return NextResponse.json(
      { error: "Payment signature verification failed." },
      { status: 400 }
    );
  }

  const paymentResponse = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${razorpayConfig.keyId}:${razorpayConfig.keySecret}`
        ).toString("base64")}`,
      },
      cache: "no-store",
    }
  );

  if (!paymentResponse.ok) {
    return NextResponse.json(
      { error: "Could not verify payment." },
      { status: 502 }
    );
  }

  const payment = await paymentResponse.json();

  if (
    payment.order_id !== orderId ||
    payment.id !== paymentId ||
    payment.status !== "captured"
  ) {
    return NextResponse.json(
      { error: "Payment was not successful." },
      { status: 400 }
    );
  }

  if (
    !Number.isSafeInteger(Number(purchase.amount)) ||
    Number(purchase.amount) <= 0 ||
    Number(payment.amount) !== Number(purchase.amount) * 100 ||
    payment.currency !== purchase.currency
  ) {
    return NextResponse.json(
      { error: "Payment amount or currency mismatch." },
      { status: 400 }
    );
  }

  const { data: permission, error: permissionError } = await adminClient
    .from("additional_service_access")
    .select("is_granted")
    .eq("student_id", account.student_id)
    .eq("service_id", purchase.service_id)
    .maybeSingle();

  if (permissionError) {
    console.error(
      "Additional service permission lookup failed:",
      permissionError
    );

    return NextResponse.json(
      { error: "Could not verify purchase permission." },
      { status: 500 }
    );
  }

  if (permission?.is_granted !== true) {
    return NextResponse.json(
      { error: "Purchase permission is not currently granted." },
      { status: 403 }
    );
  }

  if (purchase.payment_status?.toLowerCase() === "paid") {
    if (purchase.razorpay_payment_id !== paymentId) {
      return NextResponse.json(
        {
          error:
            "This purchase was already paid with a different payment.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      paymentStatus: "paid",
    });
  }

  const now = new Date().toISOString();

  const { data: updatedPurchase, error: updateError } = await adminClient
    .from("additional_service_purchases")
    .update({
      payment_status: "paid",
      razorpay_payment_id: paymentId,
      access_status: "granted",
      granted_at: now,
      updated_at: now,
    })
    .eq("id", purchase.id)
    .eq("student_id", account.student_id)
    .eq("payment_status", "pending")
    .select("id,payment_status,razorpay_payment_id")
    .maybeSingle();

  if (updateError) {
    console.error(
      "Additional service payment update failed:",
      updateError
    );

    return NextResponse.json(
      { error: "Could not save verified purchase." },
      { status: 500 }
    );
  }

  if (!updatedPurchase) {
    const { data: latestPurchase, error: latestError } = await adminClient
      .from("additional_service_purchases")
      .select("payment_status,razorpay_payment_id")
      .eq("id", purchase.id)
      .eq("student_id", account.student_id)
      .maybeSingle();

    if (
      latestError ||
      latestPurchase?.payment_status?.toLowerCase() !== "paid" ||
      latestPurchase.razorpay_payment_id !== paymentId
    ) {
      return NextResponse.json(
        { error: "Could not confirm the verified purchase." },
        { status: 409 }
      );
    }
  }

  return NextResponse.json({
    success: true,
    paymentStatus: "paid",
  });
}