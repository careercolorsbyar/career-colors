
export type RazorpayMode = "test" | "live";

export type RazorpayPaymentMode = "razorpay_test" | "razorpay";

export interface RazorpayConfig {
  mode: RazorpayMode;
  paymentMode: RazorpayPaymentMode;
  keyId: string;
  keySecret: string;
  webhookSecret: string;
}

export function getRazorpayConfig(
  mode: RazorpayMode
): RazorpayConfig {
  const isTest = mode === "test";

  const keyId = isTest
    ? process.env.RAZORPAY_KEY_ID
    : process.env.RAZORPAY_LIVE_KEY_ID;

  const keySecret = isTest
    ? process.env.RAZORPAY_KEY_SECRET
    : process.env.RAZORPAY_LIVE_KEY_SECRET;

  const webhookSecret = isTest
    ? process.env.RAZORPAY_WEBHOOK_SECRET
    : process.env.RAZORPAY_LIVE_WEBHOOK_SECRET;

  const expectedPrefix = isTest ? "rzp_test_" : "rzp_live_";

  if (!keyId || !keySecret || !webhookSecret) {
    throw new Error(
      `Razorpay ${mode} configuration is incomplete.`
    );
  }

  if (!keyId.startsWith(expectedPrefix)) {
    throw new Error(
      `Razorpay ${mode} key ID has an invalid prefix.`
    );
  }

  return {
    mode,
    paymentMode: isTest ? "razorpay_test" : "razorpay",
    keyId,
    keySecret,
    webhookSecret,
  };
}

export function getActiveRazorpayConfig(): RazorpayConfig {
  const mode = process.env.RAZORPAY_ACTIVE_MODE;

  if (mode !== "test" && mode !== "live") {
    throw new Error(
      "RAZORPAY_ACTIVE_MODE must be set to test or live."
    );
  }

  return getRazorpayConfig(mode);
}
