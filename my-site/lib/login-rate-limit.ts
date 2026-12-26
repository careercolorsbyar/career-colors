
import "server-only";

import { createHmac } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

type LoginScope = "student" | "admin";

const WINDOW_SECONDS = 15 * 60;
const ACCOUNT_MAX_ATTEMPTS = 5;
const BLOCK_SECONDS = 15 * 60;

function hashValue(value: string) {
  const secret = process.env.LOGIN_RATE_LIMIT_SECRET;

  if (!secret) {
    throw new Error("LOGIN_RATE_LIMIT_SECRET is not configured.");
  }

  return createHmac("sha256", secret)
    .update(value)
    .digest("hex");
}

async function manageBucket(
  bucketKey: string,
  action: "check" | "fail" | "reset"
) {
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc(
    "manage_login_rate_limit",
    {
      p_bucket_key: bucketKey,
      p_max_attempts: ACCOUNT_MAX_ATTEMPTS,
      p_window_seconds: WINDOW_SECONDS,
      p_block_seconds: BLOCK_SECONDS,
      p_action: action,
    }
  );

  if (error) {
    throw new Error("Unable to check login rate limit.");
  }

  return data as { blocked?: boolean } | null;
}

function getAccountKey(scope: LoginScope, identifier: string) {
  const normalizedIdentifier = identifier.trim().toLowerCase();

  return `${scope}:account:${hashValue(normalizedIdentifier)}`;
}

export async function isLoginRateLimited(
  scope: LoginScope,
  identifier: string
) {
  const bucketKey = getAccountKey(scope, identifier);

  const result = await manageBucket(bucketKey, "check");

  return Boolean(result?.blocked);
}

export async function recordFailedLogin(
  scope: LoginScope,
  identifier: string
) {
  const bucketKey = getAccountKey(scope, identifier);

  await manageBucket(bucketKey, "fail");
}

export async function clearLoginRateLimit(
  scope: LoginScope,
  identifier: string
) {
  const bucketKey = getAccountKey(scope, identifier);

  await manageBucket(bucketKey, "reset");
}
