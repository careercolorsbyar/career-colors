
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import RegisterContent from "./RegisterContent";
import LoadingScreen from "../components/LoadingScreen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

async function RegistrationPackages() {
  await connection();

  const supabase = await createClient();

  const { data: packages, error } = await supabase
    .from("packages")
    .select(
      "id, name, original_price, discount_percentage, final_price, is_active"
    )
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("REGISTRATION PACKAGES ERROR:", error);
  }

  return (
    <RegisterContent
      packages={error ? [] : packages ?? []}
    />
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <RegistrationPackages />
    </Suspense>
  );
}
