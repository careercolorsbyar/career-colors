
import { NextRequest } from "next/server";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const REPORT_BUCKET = "student-reports";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ reportId: string }> }
) {
  await connection();

  const { reportId } = await params;

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/student/login");
  }

  const adminClient = createAdminClient();

  const { data: account, error: accountError } = await adminClient
    .from("student_accounts")
    .select("student_id, is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (accountError || !account || !account.is_active) {
    redirect("/student/login");
  }

  const { data: permission } = await adminClient
    .from("student_psychometric_permissions")
    .select("psychometric_report_access")
    .eq("student_id", account.student_id)
    .maybeSingle();

  if (permission?.psychometric_report_access !== true) {
    redirect("/student/dashboard?permissionError=Psychometric+report+access+is+restricted#reports");
  }

  const { data: report, error: reportError } = await adminClient
    .from("student_reports")
    .select("student_id, storage_path, file_name")
    .eq("id", reportId)
    .eq("student_id", account.student_id)
    .maybeSingle();

  if (reportError || !report) {
    redirect("/student/dashboard?reportError=Report+not+found#reports");
  }

  const download = request.nextUrl.searchParams.get("download") === "1";

  const { data, error } = await adminClient.storage
    .from(REPORT_BUCKET)
    .createSignedUrl(
      report.storage_path,
      300,
      download ? { download: report.file_name } : undefined
    );

  if (error || !data?.signedUrl) {
    redirect("/student/dashboard?reportError=Report+could+not+be+opened#reports");
  }

  redirect(data.signedUrl);
}
