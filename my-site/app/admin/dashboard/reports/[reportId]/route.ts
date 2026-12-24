import { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const REPORT_BUCKET = "student-reports";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ reportId: string }> }
) {
  const { reportId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!admin) redirect("/admin/login");

  const adminClient = createAdminClient();
  const { data: report } = await adminClient
    .from("student_reports")
    .select("storage_path")
    .eq("id", reportId)
    .maybeSingle();
  if (!report) redirect("/admin/dashboard/reports?reportError=Report+not+found");

  const { data, error } = await adminClient.storage
    .from(REPORT_BUCKET)
    .createSignedUrl(report.storage_path, 300);
  if (error || !data?.signedUrl) {
    redirect("/admin/dashboard/reports?reportError=Report+could+not+be+opened");
  }
  redirect(data.signedUrl);
}
