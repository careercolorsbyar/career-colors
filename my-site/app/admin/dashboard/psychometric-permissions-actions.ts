"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "./requireAdminPage";

export async function updatePsychometricPermission(formData: FormData) {
  const { user } = await requireAdminPage("students");

  const studentId = String(formData.get("studentId") || "").trim();
  const action = String(formData.get("action") || "").trim();

  if (!studentId || !["grant", "revoke"].includes(action)) {
    redirect("/admin/dashboard/students?permissionError=Invalid+permission+request");
  }

  const granted = action === "grant";
  const adminClient = createAdminClient();
  const { data: account } = await adminClient
    .from("student_accounts")
    .select("auth_user_id")
    .eq("student_id", studentId)
    .maybeSingle();

  if (!account) {
    redirect("/admin/dashboard/students?permissionError=Student+account+not+found");
  }

  const { error } = await adminClient
    .from("student_psychometric_permissions")
    .upsert(
      {
        student_id: studentId,
        auth_user_id: account.auth_user_id,
        psychometric_test_access: granted,
        psychometric_report_access: granted,
        updated_at: new Date().toISOString(),
        updated_by: user.id,
      },
      { onConflict: "student_id" }
    );

  if (error) {
    redirect(
      `/admin/dashboard/students?permissionError=${encodeURIComponent(error.message)}`
    );
  }

  redirect("/admin/dashboard/students?permissionSuccess=1");
}
