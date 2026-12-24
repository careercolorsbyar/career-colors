
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../requireAdminPage";
import { Suspense } from "react";
import LoadingScreen from "@/app/components/LoadingScreen";
import ReportsSection, { type AdminReport } from "../ReportsSection";

async function ReportsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Only administrators with Reports permission can access this page.
  await requireAdminPage("reports");

  const params = await searchParams;

  const error = Array.isArray(params.reportError)
    ? params.reportError[0]
    : params.reportError;

  const success = Array.isArray(params.reportSuccess)
    ? params.reportSuccess[0]
    : params.reportSuccess;

  const adminClient = createAdminClient();

  const { data: students } = await adminClient
    .from("students")
    .select("id,full_name")
    .order("created_at", { ascending: false });

  const { data: reportRows, error: loadError } = await adminClient
    .from("student_reports")
    .select(
      "id, student_id, title, description, storage_path, file_name, file_type, file_size, created_at"
    )
    .order("created_at", { ascending: false });

  return (
    <ReportsSection
      students={(students || []).map((student) => ({
        id: student.id,
        full_name: student.full_name,
      }))}
      reports={(reportRows || []) as AdminReport[]}
      error={error}
      success={success}
      loadError={loadError?.message}
    />
  );
}

export default function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ReportsContent searchParams={searchParams} />
    </Suspense>
  );
}
