
import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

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

  if (!paymentId || !orderId || !signature) {
    return NextResponse.json({ error: "Invalid payment response." }, { status: 400 });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keySecret || !keyId) {
    return NextResponse.json({ error: "Razorpay is not configured." }, { status: 503 });
  }

  const expectedSignature = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const signatureBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const adminClient = createAdminClient();

  const { data: account } = await adminClient
    .from("student_accounts")
    .select("student_id,is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!account?.is_active) {
    return NextResponse.json({ error: "Student account is unavailable." }, { status: 403 });
  }

  const paymentResponse = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      },
    }
  );

  if (!paymentResponse.ok) {
    return NextResponse.json({ error: "Could not verify payment." }, { status: 502 });
  }

  const payment = await paymentResponse.json();

  if (
    payment.order_id !== orderId ||
    payment.id !== paymentId ||
    payment.status !== "captured"
  ) {
    return NextResponse.json({ error: "Payment was not successful." }, { status: 400 });
  }

  const { data: purchase } = await adminClient
    .from("additional_service_purchases")
    .select("id,student_id,service_id,amount,currency,payment_status")
    .eq("provider_reference", orderId)
    .maybeSingle();

  if (!purchase || purchase.student_id !== account.student_id) {
    return NextResponse.json(
      { error: "Purchase order does not belong to this student." },
      { status: 400 }
    );
  }

  if (
    Number(payment.amount) !== Number(purchase.amount) * 100 ||
    payment.currency !== purchase.currency
  ) {
    return NextResponse.json({ error: "Payment amount or currency mismatch." }, { status: 400 });
  }

  const { data: permission } = await adminClient
    .from("additional_service_access")
    .select("is_granted")
    .eq("student_id", account.student_id)
    .eq("service_id", purchase.service_id)
    .maybeSingle();

  if (permission?.is_granted !== true) {
    return NextResponse.json({ error: "Purchase permission is not currently granted." }, { status: 403 });
  }

  if (purchase.payment_status?.toLowerCase() === "paid") {
    return NextResponse.json({ success: true, paymentStatus: "paid" });
  }

  const now = new Date().toISOString();

  const { error: updateError } = await adminClient
    .from("additional_service_purchases")
    .update({
      payment_status: "paid",
      razorpay_payment_id: paymentId,
      access_status: "granted",
      granted_at: now,
      updated_at: now,
    })
    .eq("id", purchase.id)
    .eq("student_id", account.student_id);

  if (updateError) {
    console.error("Additional service payment update failed:", updateError);

    return NextResponse.json(
      { error: "Could not save verified purchase." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, paymentStatus: "paid" });
}
