
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdminPage } from "./requireAdminPage";
import { createAdminClient } from "@/lib/supabase/admin";

const permissionKeys = [
  "overview",
  "students",
  "sessions",
  "reports",
  "additional_services",
  "website",
  "account",
] as const;

type AdminPermissions = {
  overview: boolean;
  students: boolean;
  sessions: boolean;
  reports: boolean;
  additional_services: boolean;
  website: boolean;
  account: boolean;
};

function accountRedirect(message: string, type: "error" | "success"): never {
  redirect(
    `/admin/dashboard/account?${type}=${encodeURIComponent(message)}`
  );
}

async function requireMainAdmin() {
  const { isMainAdmin } = await requireAdminPage();

  if (!isMainAdmin) {
    redirect("/admin/dashboard?error=access-denied");
  }

  return createAdminClient();
}

// CREATE SUB ADMIN
export async function createSubAdmin(formData: FormData) {
  const supabase = await requireMainAdmin();

  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !email || !password) {
    accountRedirect("Please complete all required fields.", "error");
  }

  if (password.length < 8) {
    accountRedirect("Password must contain at least 8 characters.", "error");
  }

  const permissions: AdminPermissions = {
    overview: formData.get("overview") === "on",
    students: formData.get("students") === "on",
    sessions: formData.get("sessions") === "on",
    reports: formData.get("reports") === "on",
    additional_services: formData.get("additional_services") === "on",
    website: formData.get("website") === "on",
    account: formData.get("account") === "on",
  };

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
    },
  });

  if (error || !data.user) {
    accountRedirect(
      error?.message || "Could not create the Sub Admin.",
      "error"
    );
  }

  const { error: insertError } = await supabase.from("admins").insert({
    user_id: data.user.id,
    full_name: fullName,
    role: "sub_admin",
    permissions,
    is_active: true,
  });

  if (insertError) {
    await supabase.auth.admin.deleteUser(data.user.id);

    accountRedirect(
      "The admin record could not be created. Please try again.",
      "error"
    );
  }

  revalidatePath("/admin/dashboard");
  accountRedirect("Sub Admin created successfully.", "success");
}

// UPDATE SUB ADMIN PERMISSIONS
export async function updateSubAdminPermissions(formData: FormData) {
  const supabase = await requireMainAdmin();

  const userId = String(formData.get("userId") ?? "");

  if (!userId) {
    accountRedirect("Invalid Sub Admin account.", "error");
  }

  const permissions: AdminPermissions = {
    overview: formData.get("overview") === "on",
    students: formData.get("students") === "on",
    sessions: formData.get("sessions") === "on",
    reports: formData.get("reports") === "on",
    additional_services: formData.get("additional_services") === "on",
    website: formData.get("website") === "on",
    account: formData.get("account") === "on",
  };

  const { data: target } = await supabase
    .from("admins")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (!target || target.role !== "sub_admin") {
    accountRedirect("Sub Admin account not found.", "error");
  }

  const { error } = await supabase
    .from("admins")
    .update({ permissions })
    .eq("user_id", userId)
    .eq("role", "sub_admin");

  if (error) {
    accountRedirect("Could not update permissions.", "error");
  }

  revalidatePath("/admin/dashboard");
  accountRedirect("Permissions updated successfully.", "success");
}

// ACTIVATE OR DEACTIVATE SUB ADMIN
export async function setSubAdminStatus(formData: FormData) {
  const supabase = await requireMainAdmin();

  const userId = String(formData.get("userId") ?? "");
  const isActive = String(formData.get("isActive")) === "true";

  if (!userId) {
    accountRedirect("Invalid Sub Admin account.", "error");
  }

  const { data: target } = await supabase
    .from("admins")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (!target || target.role !== "sub_admin") {
    accountRedirect("Sub Admin account not found.", "error");
  }

  const { error } = await supabase
    .from("admins")
    .update({ is_active: isActive })
    .eq("user_id", userId)
    .eq("role", "sub_admin");

  if (error) {
    accountRedirect("Could not update account status.", "error");
  }

  revalidatePath("/admin/dashboard");
  accountRedirect(
    isActive ? "Sub Admin activated." : "Sub Admin deactivated.",
    "success"
  );
}
