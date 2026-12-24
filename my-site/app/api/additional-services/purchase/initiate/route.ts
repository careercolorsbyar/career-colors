import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const serviceId = typeof body?.serviceId === "string" ? body.serviceId.trim() : "";
  const quantity = Number(body?.quantity);

  if (!serviceId) {
    return NextResponse.json({ error: "Invalid service." }, { status: 400 });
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
  let totalAmount = isPsychometric ? Number(service.price) : Number(service.price);
  let selectedQuantity = 1;

  if (isFollowUp) {
    const packages = (
      Array.isArray(service.follow_up_packages)
        ? service.follow_up_packages
        : []
    ).map((item: { id?: string; quantity: number; price: number; is_enabled?: boolean }) => ({
      id: item.id || `follow-up-${item.quantity}`,
      quantity: item.quantity,
      price: item.price,
      is_enabled: item.is_enabled !== false,
    }));
    const selected = packages.find(
      (item: { quantity: number; is_enabled: boolean }) =>
        item.quantity === quantity && item.is_enabled === true
    ) as
      | { id: string; quantity: number; price: number; is_enabled: boolean }
      | undefined;
    if (!selected) {
      return NextResponse.json(
        { error: "Selected Follow-up Session option is unavailable. Please return and select an available option." },
        { status: 400 }
      );
    }
    if (
      !Number.isInteger(selected.quantity) ||
      selected.quantity <= 0 ||
      !Number.isFinite(selected.price) ||
      selected.price < 0
    ) {
      return NextResponse.json({ error: "Invalid package configuration." }, { status: 400 });
    }
    totalAmount = Number(selected.price);
    selectedQuantity = selected.quantity;
  } else if (!isPsychometric) {
    return NextResponse.json({ error: "Invalid service." }, { status: 400 });
  }

  if (isPsychometric) {
    const { data: existingPurchase } = await adminClient
      .from("additional_service_purchases")
      .select("id")
      .eq("student_id", account.student_id)
      .eq("service_id", service.id)
      .in("payment_status", ["captured", "paid", "succeeded", "successful", "completed"])
      .limit(1)
      .maybeSingle();

    if (existingPurchase) {
      return NextResponse.json(
        { error: "Psychometric Test Analysis can only be purchased once." },
        { status: 409 }
      );
    }
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json(
      { error: "Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET." },
      { status: 503 }
    );
  }

  const razorpayResponse = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({
      amount: totalAmount * 100,
      currency: service.currency || "INR",
      receipt: `as-${account.student_id}-${service.id}`.slice(0, 40),
    }),
  });

  if (!razorpayResponse.ok) {
    return NextResponse.json(
      { error: "Razorpay order creation failed." },
      { status: 502 }
    );
  }

  const order = await razorpayResponse.json();
  const { error: purchaseError } = await adminClient
    .from("additional_service_purchases")
    .insert({
      student_id: account.student_id,
      service_id: service.id,
      amount: totalAmount,
      currency: service.currency || "INR",
      payment_mode: "razorpay",
      payment_status: "pending",
      provider_reference: order.id,
      purchase_snapshot: {
        service_id: service.id,
        service_name: service.name,
        price: isPsychometric ? Number(service.price) : Number(service.price),
        quantity: isFollowUp ? selectedQuantity : 1,
        total_amount: totalAmount,
        currency: service.currency || "INR",
      },
      access_status: "locked",
    });

  if (purchaseError) {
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
}
