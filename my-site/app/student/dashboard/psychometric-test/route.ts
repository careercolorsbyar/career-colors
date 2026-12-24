import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const PSYCHOMETRIC_TEST_URL = "https://careercolors.edumilestones.com/";

export async function GET() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/student/login");
  }

  const adminClient = createAdminClient();
  const { data: account } = await adminClient
    .from("student_accounts")
    .select("student_id,is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!account?.is_active) {
    redirect("/student/login");
  }

  const { data: permission } = await adminClient
    .from("student_psychometric_permissions")
    .select("psychometric_test_access")
    .eq("student_id", account.student_id)
    .maybeSingle();

  if (permission?.psychometric_test_access !== true) {
    redirect("/student/dashboard?permissionError=Psychometric+test+access+is+restricted#reports");
  }

  redirect(PSYCHOMETRIC_TEST_URL);
}
