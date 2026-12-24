
"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";

export async function loginStudent(formData: FormData) {
  const studentCode = String(formData.get("studentId") || "").trim();
  const password = String(formData.get("password") || "");

  if (!studentCode || !password) {
    redirect("/student/login?error=invalid");
  }

  const adminClient = createAdminClient();

  const { data: account } = await adminClient
    .from("student_accounts")
    .select("auth_user_id, is_active")
    .eq("student_code", studentCode)
    .maybeSingle();

  if (!account || !account.is_active) {
    redirect("/student/login?error=invalid");
  }

  const { data: authUser, error: userError } =
    await adminClient.auth.admin.getUserById(account.auth_user_id);

  if (userError || !authUser.user?.email) {
    redirect("/student/login?error=invalid");
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: authUser.user.email,
    password,
  });

  if (error) {
    redirect("/student/login?error=invalid");
  }

  redirect("/student/dashboard");
}
