
import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getRazorpayConfig,
  type RazorpayMode,
  type RazorpayConfig,
} from "@/lib/razorpay/config";

type RazorpayWebhookEvent = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        captured?: boolean;
      };
    };
  };
};

function verifySignature(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  if (!/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(rawBody)
    .digest();

  const received = Buffer.from(signature, "hex");

  return (
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
}

function identifyWebhookMode(
  rawBody: string,
  signature: string
): { mode: RazorpayMode; config: RazorpayConfig } | null {
  const matches: {
    mode: RazorpayMode;
    config: RazorpayConfig;
  }[] = [];

  const modes: RazorpayMode[] = ["test", "live"];

  for (const mode of modes) {
    try {
      const config = getRazorpayConfig(mode);

      if (
        verifySignature(
          rawBody,
          signature,
          config.webhookSecret
        )
      ) {
        matches.push({ mode, config });
      }
    } catch {
      // An unavailable configuration cannot authenticate an event.
      continue;
    }
  }

  // Reject ambiguous signatures rather than guessing the mode.
  if (matches.length !== 1) {
    return null;
  }

  return matches[0];
}

export async function POST(request: NextRequest) {
  let admin: ReturnType<typeof createAdminClient>;

  try {
    admin = createAdminClient();
  } catch (error) {
    console.error("Webhook Supabase configuration error:", error);

    return NextResponse.json(
      { success: false, message: "Webhook server configuration error." },
      { status: 503 }
    );
  }

  let eventId = "";
  let eventRecorded = false;

  try {
    const rawBody = await request.text();

    const signature = request.headers.get("x-razorpay-signature");
    eventId = request.headers.get("x-razorpay-event-id") || "";

    if (!signature || !eventId || eventId.length > 255) {
      console.error("Razorpay webhook rejected: missing or invalid headers.");

      return NextResponse.json(
        { success: false, message: "Invalid webhook headers." },
        { status: 400 }
      );
    }

    // Identify the mode using the matching webhook secret.
    const authenticated = identifyWebhookMode(rawBody, signature);

    if (!authenticated) {
      console.error(
        "Razorpay webhook rejected: signature verification failed or mode was ambiguous."
      );

      return NextResponse.json(
        { success: false, message: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const { mode, config } = authenticated;
    const paymentMode = config.paymentMode;
    const isDemo = mode === "test";

    let event: RazorpayWebhookEvent;

    try {
      event = JSON.parse(rawBody) as RazorpayWebhookEvent;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid webhook payload." },
        { status: 400 }
      );
    }

    if (typeof event.event !== "string") {
      return NextResponse.json(
        { success: false, message: "Invalid webhook event." },
        { status: 400 }
      );
    }

    // Register the event before processing it.
    const { error: insertError } = await admin
      .from("razorpay_webhook_events")
      .insert({
        event_id: eventId,
        event_type: event.event,
        processing_status: "received",
      });

    if (insertError) {
      if (insertError.code === "23505") {
        const { data: existing, error: lookupError } = await admin
          .from("razorpay_webhook_events")
          .select("processing_status")
          .eq("event_id", eventId)
          .maybeSingle();

        if (lookupError || !existing) {
          return NextResponse.json(
            { success: false, message: "Unable to check duplicate event." },
            { status: 500 }
          );
        }

        if (
          existing.processing_status === "processed" ||
          existing.processing_status === "ignored"
        ) {
          return NextResponse.json({
            success: true,
            duplicate: true,
          });
        }

        if (existing.processing_status === "received") {
          return NextResponse.json(
            {
              success: false,
              message:
                "This webhook event is still being processed. Please retry.",
            },
            { status: 500 }
          );
        }

        if (existing.processing_status !== "failed") {
          return NextResponse.json(
            { success: false, message: "Event cannot be retried." },
            { status: 409 }
          );
        }

        // Claim a failed event for retry.
        const { data: retryEvent, error: retryError } = await admin
          .from("razorpay_webhook_events")
          .update({
            processing_status: "received",
            error_message: null,
            processed_at: null,
          })
          .eq("event_id", eventId)
          .eq("processing_status", "failed")
          .select("id")
          .maybeSingle();

        if (retryError) {
          throw new Error(retryError.message);
        }

        if (!retryEvent) {
          return NextResponse.json(
            {
              success: false,
              message: "Webhook retry is already in progress.",
            },
            { status: 500 }
          );
        }
      } else {
        console.error(
          "Webhook event registration failed:",
          insertError.message
        );

        return NextResponse.json(
          { success: false, message: "Unable to register webhook event." },
          { status: 500 }
        );
      }
    }

    eventRecorded = true;

    // Only payment.captured events update payment records.
    if (event.event !== "payment.captured") {
      const { error } = await admin
        .from("razorpay_webhook_events")
        .update({
          processing_status: "ignored",
          processed_at: new Date().toISOString(),
        })
        .eq("event_id", eventId);

      if (error) throw error;

      return NextResponse.json({
        success: true,
        message: "Event ignored.",
      });
    }

    const payment = event.payload?.payment?.entity;

    if (
      !payment ||
      typeof payment.id !== "string" ||
      typeof payment.order_id !== "string" ||
      typeof payment.amount !== "number" ||
      !Number.isSafeInteger(payment.amount) ||
      typeof payment.currency !== "string" ||
      payment.status !== "captured" ||
      payment.captured !== true
    ) {
      throw new Error("Captured payment information is invalid.");
    }

    const paymentId = payment.id;
    const razorpayOrderId = payment.order_id;
    const amountInPaise = payment.amount;

    if (
      !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
      !/^order_[a-zA-Z0-9]+$/.test(razorpayOrderId) ||
      amountInPaise <= 0 ||
      payment.currency !== "INR"
    ) {
      throw new Error("Invalid Razorpay payment details.");
    }

    // --------------------------------------------------
    // 1. Package registration payment.
    // --------------------------------------------------

    const { data: packageOrder, error: packageLookupError } =
      await admin
        .from("package_orders")
        .select(
          "id, final_price, payment_status, payment_mode, razorpay_order_id"
        )
        .eq("razorpay_order_id", razorpayOrderId)
        .maybeSingle();

    if (packageLookupError) {
      throw new Error(packageLookupError.message);
    }

    if (packageOrder) {
      if (packageOrder.payment_mode !== paymentMode) {
        throw new Error(
          "Webhook mode does not match the registration order."
        );
      }

      const rupeeAmount = Number(packageOrder.final_price);

      if (
        !Number.isSafeInteger(rupeeAmount) ||
        rupeeAmount <= 0 ||
        rupeeAmount * 100 !== amountInPaise
      ) {
        throw new Error("Package payment does not match the order.");
      }

      if (
        packageOrder.payment_status !== "pending" &&
        packageOrder.payment_status !== "paid"
      ) {
        throw new Error("Package order has an invalid payment status.");
      }

      const { data: paymentRecord, error: paymentLookupError } =
        await admin
          .from("payments")
          .select(
            "id, amount, payment_status, razorpay_payment_id, razorpay_order_id"
          )
          .eq("order_id", packageOrder.id)
          .maybeSingle();

      if (paymentLookupError || !paymentRecord) {
        throw new Error(
          paymentLookupError?.message ??
            "Package payment record not found."
        );
      }

      if (
        Number(paymentRecord.amount) !== rupeeAmount ||
        paymentRecord.razorpay_order_id !== razorpayOrderId
      ) {
        throw new Error("Package payment record does not match.");
      }

      if (paymentRecord.payment_status === "paid") {
        if (paymentRecord.razorpay_payment_id !== paymentId) {
          throw new Error("Package order was paid using another payment.");
        }
      } else if (paymentRecord.payment_status === "pending") {
        const { data: updatedPayment, error: updatePaymentError } =
          await admin
            .from("payments")
            .update({
              payment_status: "paid",
              payment_method: paymentMode,
              is_demo: isDemo,
              transaction_reference: paymentId,
              razorpay_order_id: razorpayOrderId,
              razorpay_payment_id: paymentId,
            })
            .eq("id", paymentRecord.id)
            .eq("payment_status", "pending")
            .select("id")
            .maybeSingle();

        if (updatePaymentError) {
          throw new Error(updatePaymentError.message);
        }

        if (!updatedPayment) {
          const { data: latestPayment, error: latestError } =
            await admin
              .from("payments")
              .select("payment_status, razorpay_payment_id")
              .eq("id", paymentRecord.id)
              .maybeSingle();

          if (
            latestError ||
            latestPayment?.payment_status !== "paid" ||
            latestPayment.razorpay_payment_id !== paymentId
          ) {
            throw new Error("Package payment could not be confirmed.");
          }
        }
      } else {
        throw new Error("Package payment record is not pending.");
      }

      if (packageOrder.payment_status === "pending") {
        const { data: updatedOrder, error: updateOrderError } =
          await admin
            .from("package_orders")
            .update({ payment_status: "paid" })
            .eq("id", packageOrder.id)
            .eq("payment_status", "pending")
            .select("id")
            .maybeSingle();

        if (updateOrderError) {
          throw new Error(updateOrderError.message);
        }

        if (!updatedOrder) {
          const { data: latestOrder, error: latestOrderError } =
            await admin
              .from("package_orders")
              .select("payment_status")
              .eq("id", packageOrder.id)
              .maybeSingle();

          if (
            latestOrderError ||
            latestOrder?.payment_status !== "paid"
          ) {
            throw new Error("Package order could not be marked paid.");
          }
        }
      }
    } else {
      // --------------------------------------------------
      // 2. Additional-service payment.
      // --------------------------------------------------

      const { data: purchase, error: purchaseLookupError } =
        await admin
          .from("additional_service_purchases")
          .select(
            "id, student_id, service_id, amount, currency, payment_mode, provider_mode, payment_status, access_status, razorpay_payment_id"
          )
          .eq("provider_reference", razorpayOrderId)
          .maybeSingle();

      if (purchaseLookupError) {
        throw new Error(purchaseLookupError.message);
      }

      if (!purchase) {
        throw new Error("No matching internal purchase was found.");
      }

      const purchaseAmount = Number(purchase.amount);

      const validation = {
        authenticatedMode: mode,
        storedPaymentMode: purchase.payment_mode,
        storedProviderMode: purchase.provider_mode,
        storedAmount: purchaseAmount,
        webhookAmountPaise: amountInPaise,
        storedCurrency: purchase.currency,
        webhookCurrency: payment.currency,
        checks: {
          paymentModeMatches:
            purchase.payment_mode === "razorpay",
          providerModeMatches:
            purchase.provider_mode === mode,
          amountIsValid:
            Number.isSafeInteger(purchaseAmount) &&
            purchaseAmount > 0,
          amountMatches:
            purchaseAmount * 100 === amountInPaise,
          currencyMatches:
            purchase.currency === payment.currency,
        },
      };

      console.info(
        "Razorpay additional-service validation diagnostics:",
        JSON.stringify(validation)
      );

      if (
        purchase.payment_mode !== "razorpay" ||
        purchase.provider_mode !== mode ||
        !Number.isSafeInteger(purchaseAmount) ||
        purchaseAmount <= 0 ||
        purchaseAmount * 100 !== amountInPaise ||
        purchase.currency !== payment.currency
      ) {
        throw new Error(
          "Additional-service payment does not match the authenticated mode or order."
        );
      }

      if (
        purchase.payment_status !== "pending" &&
        purchase.payment_status !== "paid"
      ) {
        throw new Error(
          "Additional-service purchase has an invalid status."
        );
      }

      if (purchase.payment_status === "paid") {
        if (purchase.razorpay_payment_id !== paymentId) {
          throw new Error(
            "Additional-service purchase was paid using another payment."
          );
        }
      } else {
        const now = new Date().toISOString();

        const { data: updatedPurchase, error: updatePurchaseError } =
          await admin
            .from("additional_service_purchases")
            .update({
              payment_status: "paid",
              razorpay_payment_id: paymentId,
              access_status: "granted",
              granted_at: now,
              updated_at: now,
            })
            .eq("id", purchase.id)
            .eq("payment_status", "pending")
            .select("id")
            .maybeSingle();

        if (updatePurchaseError) {
          throw new Error(updatePurchaseError.message);
        }

        if (!updatedPurchase) {
          const { data: latestPurchase, error: latestError } =
            await admin
              .from("additional_service_purchases")
              .select("payment_status, razorpay_payment_id")
              .eq("id", purchase.id)
              .maybeSingle();

          if (
            latestError ||
            latestPurchase?.payment_status !== "paid" ||
            latestPurchase.razorpay_payment_id !== paymentId
          ) {
            throw new Error(
              "Additional-service purchase could not be confirmed."
            );
          }
        }
      }
    }

    // Mark event processed only after payment update succeeds.
    const { error: completedError } = await admin
      .from("razorpay_webhook_events")
      .update({
        processing_status: "processed",
        error_message: null,
        processed_at: new Date().toISOString(),
      })
      .eq("event_id", eventId);

    if (completedError) {
      throw new Error(completedError.message);
    }

    return NextResponse.json({
      success: true,
      paymentStatus: "paid",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown webhook error.";

    console.error("Razorpay webhook processing failed:", message);

    if (eventRecorded && eventId) {
      await admin
        .from("razorpay_webhook_events")
        .update({
          processing_status: "failed",
          error_message: message.slice(0, 1000),
        })
        .eq("event_id", eventId);
    }

    return NextResponse.json(
      { success: false, message: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
