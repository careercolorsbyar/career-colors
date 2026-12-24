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

  const { data: service } = await adminClient
    .from("additional_services")
    .select("id")
    .eq("slug", "psychometric-analysis")
    .maybeSingle();

  if (!service) {
    redirect("/student/dashboard#additional-services");
  }

  const { data: purchase } = await adminClient
    .from("additional_service_purchases")
    .select("payment_status,access_status")
    .eq("student_id", account.student_id)
    .eq("service_id", service.id)
    .in("payment_status", ["captured", "paid", "succeeded", "successful", "completed"])
    .eq("access_status", "granted")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!purchase) {
    redirect("/student/dashboard#additional-services");
  }

  redirect(PSYCHOMETRIC_TEST_URL);
}
