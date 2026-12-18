
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function submitAppointment(formData: FormData) {
  const full_name = String(
    formData.get("full_name") ?? ""
  ).trim();

  const email = String(
    formData.get("email") ?? ""
  ).trim();

  const phone = String(
    formData.get("phone") ?? ""
  ).trim();

  const service_name = String(
    formData.get("service_name") ?? ""
  ).trim();

  const starts_at = String(
    formData.get("starts_at") ?? ""
  );

  const date = new Date(starts_at);

  if (
    !full_name ||
    !email.includes("@") ||
    !service_name ||
    !starts_at ||
    Number.isNaN(date.getTime()) ||
    date <= new Date()
  ) {
    throw new Error("Please enter valid appointment details.");
  }

  const supabase = await createClient();

   const { error } = await supabase
    .from("appointments")
    .insert({
      full_name,
      email,
      phone: phone || null,
      service_name,
      starts_at: date.toISOString(),
    });

  if (error) {
    console.error("Appointment error:", error);
    throw new Error("Could not submit appointment request.");
  }

  redirect("/book-appointment?requested=1");
}
