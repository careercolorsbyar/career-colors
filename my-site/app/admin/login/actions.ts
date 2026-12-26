
"use server";

import { createClient } from "@/lib/supabase/server";
import {
  isLoginRateLimited,
  recordFailedLogin,
  clearLoginRateLimit,
} from "@/lib/login-rate-limit";
import { redirect } from "next/navigation";

export async function loginAdmin(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/admin/login?error=invalid");
  }

  // Check account and IP rate limits.
  const blocked = await isLoginRateLimited("admin", email);

  if (blocked) {
    redirect("/admin/login?error=invalid");
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    await recordFailedLogin("admin", email);
    redirect("/admin/login?error=invalid");
  }

  // Get the administrator's role and permissions.
  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("role, permissions, is_active")
    .eq("user_id", data.user.id)
    .maybeSingle();

  // Reject accounts that are not registered as active admins.
  if (adminError || !admin || !admin.is_active) {
    await supabase.auth.signOut();
    await recordFailedLogin("admin", email);
    redirect("/admin/login?error=unauthorized");
  }

  // Main Admin always starts at Overview.
  if (admin.role === "main_admin") {
    await clearLoginRateLimit("admin", email);
    redirect("/admin/dashboard");
  }

  // Reject unexpected roles.
  if (admin.role !== "sub_admin") {
    await supabase.auth.signOut();
    await recordFailedLogin("admin", email);
    redirect("/admin/login?error=unauthorized");
  }

  const permissions = admin.permissions as Record<string, boolean>;

  await clearLoginRateLimit("admin", email);

  // Send Sub Admin to the first section they can access.
  if (permissions?.overview === true) {
    redirect("/admin/dashboard");
  }

  if (permissions?.students === true) {
    redirect("/admin/dashboard/students");
  }

  if (permissions?.sessions === true) {
    redirect("/admin/dashboard/sessions");
  }

  if (permissions?.reports === true) {
    redirect("/admin/dashboard/reports");
  }

  if (permissions?.website === true) {
    redirect("/admin/dashboard/website");
  }

  redirect("/admin/dashboard/account");
}

export async function logoutAdmin() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/admin/login");
}
