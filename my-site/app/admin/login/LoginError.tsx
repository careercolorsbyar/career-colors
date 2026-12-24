"use client";

import { useSearchParams } from "next/navigation";

export function LoginError() {
  const searchParams = useSearchParams();
  const hasError = searchParams.get("error") === "invalid";

  if (!hasError) return null;

  return (
    <div
      role="alert"
      style={{
        padding: "11px 14px",
        marginBottom: "18px",
        borderRadius: "8px",
        background: "#fff0f0",
        color: "#b42318",
        border: "1px solid #f5c2c0",
        fontSize: "13px",
      }}
    >
      Incorrect email or password. Please try again.
    </div>
  );
}