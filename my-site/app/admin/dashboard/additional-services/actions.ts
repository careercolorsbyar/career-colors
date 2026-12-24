"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../requireAdminPage";

function redirectWithResult(message: string, type: "error" | "success"): never {
  redirect(
    `/admin/dashboard/additional-services?${type}=${encodeURIComponent(message)}`
  );
}

export async function updateAdditionalService(formData: FormData) {
  const { user } = await requireAdminPage("additional_services");
  const serviceId = String(formData.get("serviceId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(String(formData.get("price") ?? "").trim());
  const isAvailable = formData.get("isAvailable") === "true";

  if (!serviceId || !name || !Number.isFinite(price) || price < 0) {
    redirectWithResult("Please provide a valid service name and price.", "error");
  }

  const adminClient = createAdminClient();
  const { data: service, error: lookupError } = await adminClient
    .from("additional_services")
    .select("id,slug")
    .eq("id", serviceId)
    .maybeSingle();

  if (lookupError || !service) {
    redirectWithResult("Additional service not found.", "error");
  }

  const { error } = await adminClient
    .from("additional_services")
    .update({
      name,
      description,
      price: Math.round(price),
      is_available: isAvailable,
      updated_at: new Date().toISOString(),
    })
    .eq("id", serviceId);

  if (error) {
    redirectWithResult(`Could not update service: ${error.message}`, "error");
  }

  revalidatePath("/admin/dashboard/additional-services");
  redirectWithResult("Service updated successfully.", "success");
}

export async function saveFollowUpPackages(formData: FormData) {
  await requireAdminPage("additional_services");
  const serviceId = String(formData.get("serviceId") ?? "").trim();

  let packages: unknown;
  try {
    packages = JSON.parse(String(formData.get("packages") ?? "[]"));
  } catch {
    return { ok: false, error: "Invalid package data." };
  }
  if (!serviceId || !Array.isArray(packages)) {
    return { ok: false, error: "Invalid package data." };
  }

  const quantities = new Set<number>();
  for (const item of packages) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Invalid package data." };
    }
    const packageId = (item as { id?: unknown }).id;
    if (typeof packageId !== "string" || !packageId) {
      return { ok: false, error: "Invalid package data." };
    }
    const quantity = Number((item as { quantity?: unknown }).quantity);
    const price = Number((item as { price?: unknown }).price);
    const isEnabled = (item as { is_enabled?: unknown }).is_enabled;
    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(price) ||
      price < 0 ||
      typeof isEnabled !== "boolean" ||
      quantities.has(quantity)
    ) {
      return { ok: false, error: "Quantities must be unique positive whole numbers and prices must be valid." };
    }
    quantities.add(quantity);
  }

  const adminClient = createAdminClient();
  const { data: service, error } = await adminClient
    .from("additional_services")
    .select("id")
    .eq("id", serviceId)
    .eq("slug", "follow-up-session")
    .maybeSingle();
  if (error || !service) {
    return { ok: false, error: "Follow-up service not found." };
  }

  const { error: updateError } = await adminClient
    .from("additional_services")
    .update({ follow_up_packages: packages, updated_at: new Date().toISOString() })
    .eq("id", serviceId)
    .eq("slug", "follow-up-session");
  if (updateError) {
    return { ok: false, error: `Could not save packages: ${updateError.message}` };
  }

  revalidatePath("/admin/dashboard/additional-services");
  revalidatePath("/student/dashboard");
  return { ok: true };
}

export async function updateAdditionalServiceAccess(
  formData: FormData
): Promise<
  | { ok: false; error: string }
  | { ok: true; isGranted: boolean }
> {
  const { user } = await requireAdminPage("additional_services");
  const studentId = String(formData.get("studentId") ?? "").trim();
  const serviceId = String(formData.get("serviceId") ?? "").trim();
  const action = String(formData.get("accessAction") ?? "").trim();

  if (!studentId || !serviceId || !["grant", "revoke"].includes(action)) {
    return { ok: false, error: "Invalid access request." };
  }

  const adminClient = createAdminClient();
  const [{ data: student, error: studentError }, { data: service, error: serviceError }] =
    await Promise.all([
      adminClient.from("students").select("id").eq("id", studentId).maybeSingle(),
      adminClient
        .from("additional_services")
        .select("id")
        .eq("id", serviceId)
        .maybeSingle(),
    ]);

  if (studentError || serviceError || !student || !service) {
    return { ok: false, error: "Student or additional service not found." };
  }

  const now = new Date().toISOString();
  let access: Record<string, string | boolean | null> = {};

  if (action === "grant") {
    access = {
      is_granted: true,
      granted_at: now,
      granted_by: user.id,
      revoked_at: null,
      revoked_by: null,
      updated_at: now,
    };
  } else {
    access = {
      is_granted: false,
      granted_at: null,
      granted_by: null,
      revoked_at: now,
      revoked_by: user.id,
      updated_at: now,
    };
  }

  const { error } = await adminClient
    .from("additional_service_access")
    .upsert(
      {
        student_id: studentId,
        service_id: serviceId,
        ...access,
      },
      { onConflict: "student_id,service_id" }
    );

  if (error) {
    return { ok: false, error: `Could not update access: ${error.message}` };
  }

  revalidatePath("/admin/dashboard/additional-services");
  return {
    ok: true,
    isGranted: action === "grant",
  };
}
