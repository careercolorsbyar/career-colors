
import LoadingScreen from "../../components/LoadingScreen";
import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "./requireAdminPage";
import styles from "./page.module.css";

async function OverviewContent() {
  // Only admins with Overview permission can access this page.
  await requireAdminPage("overview");

  const adminClient = createAdminClient();

  const [
    { data: students },
    { data: accounts },
    { data: sessions },
    { data: reports },
  ] = await Promise.all([
    adminClient.from("students").select("id"),
    adminClient.from("student_accounts").select("student_id,is_active"),
    adminClient.from("student_sessions").select("id"),
    adminClient.from("student_reports").select("id"),
  ]);

  const activeAccounts = (accounts || []).filter(
    (account) => account.is_active
  ).length;

  return (
    <section className={styles.overview}>
      <div className={styles.overviewCopy}>
        <p className={styles.kicker}>Admin dashboard</p>
        <h2>Everything, clearly in view.</h2>
        <p>
          Manage students, counselling sessions and shared reports from one
          place.
        </p>
      </div>

      <div className={styles.statGrid}>
        <article className={styles.statYellow}>
          <span>Students</span>
          <strong>{students?.length || 0}</strong>
        </article>

        <article className={styles.statPink}>
          <span>Active accounts</span>
          <strong>{activeAccounts}</strong>
        </article>

        <article className={styles.statMint}>
          <span>Sessions</span>
          <strong>{sessions?.length || 0}</strong>
        </article>

        <article className={styles.statBlue}>
          <span>Reports</span>
          <strong>{reports?.length || 0}</strong>
        </article>
      </div>
    </section>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <OverviewContent />
    </Suspense>
  );
}
