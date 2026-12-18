
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function submitEnquiry(formData: FormData) {
  const full_name = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!full_name || !email.includes("@") || !message) {
    throw new Error("Enter your name, valid email and message.");
  }

  const supabase = await createClient();

  const { error } = await supabase.from("enquiries").insert({
    full_name,
    email,
    phone,
    message,
  });

 if (error) {
  console.error("SUPABASE ERROR:", error);
  throw new Error(error.message);
}

  redirect("/contact?submitted=1");
}
