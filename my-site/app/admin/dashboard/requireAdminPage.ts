
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type AdminPermissions = {
  overview: boolean;
  students: boolean;
  sessions: boolean;
  reports: boolean;
  additional_services: boolean;
  website: boolean;
  account: boolean;
};

export async function requireAdminPage(
  requiredPermission?: keyof AdminPermissions
) {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: admin, error } = await supabase
    .from("admins")
    .select("user_id, role, permissions, is_active, created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !admin || !admin.is_active) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  const permissions = admin.permissions as AdminPermissions;

  // Main Admin always has full access.
  if (
    admin.role !== "main_admin" &&
    requiredPermission &&
    permissions?.[requiredPermission] !== true
  ) {
    redirect("/admin/dashboard?error=access-denied");
  }

  return {
    user,
    supabase,
    admin,
    permissions,
    isMainAdmin: admin.role === "main_admin",
  };
}
