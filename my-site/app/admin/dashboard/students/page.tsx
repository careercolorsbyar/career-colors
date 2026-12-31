
import PendingButton from "../PendingButton";
import { createAdminClient } from "@/lib/supabase/admin";
import { createStudentAccount } from "../actions";
import { updatePsychometricPermission } from "../psychometric-permissions-actions";
import { requireAdminPage } from "../requireAdminPage";
import { Suspense } from "react";
import LoadingScreen from "@/app/components/LoadingScreen";
import styles from "../page.module.css";
import Link from "next/link";

function normalizeStatus(value: string | null | undefined) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

function paymentStatusForStudent(
  studentId: string,
  orders: Array<{
    id: string;
    student_id: string;
    payment_status: string;
    created_at: string;
  }>,
  payments: Array<{
    order_id: string;
    payment_status: string;
    created_at: string;
  }>,
  paymentVerificationFailed = false
) {
  if (paymentVerificationFailed) return "Verification error";

  const studentOrders = orders
    .filter((order) => order.student_id === studentId)
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));

  const refundedStatuses = new Set(["refunded", "refund", "partially_refunded"]);
  const failedStatuses = new Set([
    "failed",
    "cancelled",
    "canceled",
    "declined",
    "error",
  ]);
  const pendingStatuses = new Set([
    "pending",
    "processing",
    "initiated",
    "created",
  ]);
  const paidStatuses = new Set(["paid"]);

  for (const order of studentOrders) {
    const orderStatus = normalizeStatus(order.payment_status);
    const associatedPayments = payments
      .filter((payment) => payment.order_id === order.id)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));

    if (
      paidStatuses.has(orderStatus) &&
      associatedPayments.some(
        (payment) =>
          normalizeStatus(payment.payment_status) === "paid"
      ) &&
      !associatedPayments.some((payment) =>
        refundedStatuses.has(normalizeStatus(payment.payment_status))
      ) &&
      !refundedStatuses.has(orderStatus)
    ) {
      return "Paid";
    }
  }

  const latestOrder = studentOrders[0];
  if (!latestOrder) return "Unpaid";

  const orderStatus = normalizeStatus(latestOrder.payment_status);
  const latestPayment = payments
    .filter((payment) => payment.order_id === latestOrder.id)
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];
  const paymentStatus = normalizeStatus(latestPayment?.payment_status);

  if (
    refundedStatuses.has(orderStatus) ||
    refundedStatuses.has(paymentStatus)
  ) {
    return "Refunded";
  }

  if (
    failedStatuses.has(orderStatus) ||
    failedStatuses.has(paymentStatus)
  ) {
    return "Failed";
  }

  if (
    pendingStatuses.has(orderStatus) ||
    pendingStatuses.has(paymentStatus)
  ) {
    return "Pending";
  }

  if (
    paidStatuses.has(orderStatus) &&
    paidStatuses.has(paymentStatus)
  ) {
    return "Paid";
  }

  return "Unpaid";
}

async function StudentsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Check Students permission before loading student information.
  await requireAdminPage("students");

  const params = await searchParams;

  const error = Array.isArray(params.studentAccountError)
    ? params.studentAccountError[0]
    : params.studentAccountError;
  const permissionError = Array.isArray(params.permissionError)
    ? params.permissionError[0]
    : params.permissionError;
  const search = String(
    Array.isArray(params.search) ? params.search[0] : params.search || ""
  )
    .trim()
    .toLowerCase();

  const adminClient = createAdminClient();

  const { data: students, error: studentsError } = await adminClient
    .from("students")
    .select("id,full_name,email,phone")
    .order("created_at", { ascending: false });

  const { data: accounts } = await adminClient
    .from("student_accounts")
    .select("student_id,student_code,is_active");

  const studentsForOrders = students || [];
  const ordersResult =
    studentsForOrders.length > 0
      ? await adminClient
          .from("package_orders")
          .select("id,student_id,payment_status,created_at")
          .in(
            "student_id",
            studentsForOrders.map((student) => student.id)
          )
      : null;
  const { data: orders } = ordersResult || {
    data: [] as Array<{
      id: string;
      student_id: string;
      payment_status: string;
      created_at: string;
    }>,
  };
  const ordersError = ordersResult?.error;

  const packageOrders = orders || [];
  const paymentsResult =
    packageOrders.length > 0
      ? await adminClient
          .from("payments")
          .select("order_id,payment_status,created_at")
          .in(
            "order_id",
            packageOrders.map((order) => order.id)
          )
      : null;
  const { data: payments } = paymentsResult || {
    data: [] as Array<{
      order_id: string;
      payment_status: string;
      created_at: string;
    }>,
  };
  const paymentsError = paymentsResult?.error;
  const paymentVerificationFailed = Boolean(ordersError || paymentsError);

  const { data: permissions } = await adminClient
    .from("student_psychometric_permissions")
    .select(
      "student_id,psychometric_test_access,psychometric_report_access"
    );

  const accountMap = new Map(
    (accounts || []).map((account) => [
      account.student_id,
      account,
    ])
  );

  const permissionMap = new Map(
    (permissions || []).map((permission) => [
      permission.student_id,
      permission,
    ])
  );

  const filteredStudents = (students || []).filter((student) => {
    if (!search) return true;
    const account = accountMap.get(student.id);
    return [student.full_name, student.email, account?.student_code]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(search));
  });

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
  <div>
    <p className={styles.kicker}>Student management</p>
    <h2>Students &amp; accounts</h2>
  </div>

  <Link
    href="/api/admin/students/export"
    className={styles.exportButton}
  >
    <svg
      aria-hidden="true"
      className={styles.exportIcon}
      viewBox="0 0 24 24"
      fill="none"
    >
      <path d="M12 3v11m0 0 4-4m-4 4-4-4M5 15v5h14v-5" />
    </svg>
    Download Student CSV
  </Link>
</div>

      {error && (
        <p className={styles.alertError} role="alert">
          {error}
        </p>
      )}

      {params.created && (
        <p className={styles.alertSuccess} role="status">
          Student account created successfully.
        </p>
      )}

      {permissionError && (
        <p className={styles.alertError} role="alert">
          {permissionError}
        </p>
      )}

      {params.permissionSuccess && (
        <p className={styles.alertSuccess} role="status">
          Psychometric permission updated successfully.
        </p>
      )}

      {studentsError && (
        <p className={styles.alertError}>
          Could not load students: {studentsError.message}
        </p>
      )}

      <div className={styles.studentLayout}>
        <form className={styles.accountForm} action={createStudentAccount}>
          <h3>Create student login</h3>
          <p>
            Select a registered student and assign secure portal credentials.
          </p>
          <p>
            Only paid students without an existing account can receive a portal
            account. Pending, failed, refunded, or unpaid students are not
            eligible.
          </p>

          <label>
            Student
            <select name="studentId" required>
              <option value="">Choose a student</option>
              {(students || []).map((student) => {
                const account = accountMap.get(student.id);
                const paymentStatus = paymentStatusForStudent(
                  student.id,
                  packageOrders,
                  payments || [],
                  paymentVerificationFailed
                );
                const eligible =
                  paymentStatus === "Paid" &&
                  !account;
                const reason = account?.is_active
                  ? "active account already exists"
                  : account
                    ? "account already exists"
                    : paymentStatus === "Paid"
                      ? ""
                      : `payment status: ${paymentStatus}`;

                return (
                  <option
                    key={student.id}
                    value={student.id}
                    disabled={!eligible}
                  >
                    {student.full_name} — {student.email}
                    {reason ? ` — ${reason}` : ""}
                  </option>
                );
              })}
            </select>
          </label>

          <label>
            Student ID
            <input
              name="studentCode"
              placeholder="Example: CC2026001"
              required
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              minLength={8}
              required
            />
          </label>

          <PendingButton
            label="Create Student Account"
            pendingLabel="Creating Account..."
            className={styles.primaryButton}
          />
        </form>

        <div className={styles.tablePanel}>
          <h3>Registered students</h3>

          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Student ID</th>
                  <th>Status</th>
                  <th>Payment status</th>
                </tr>
              </thead>

              <tbody>
                {(filteredStudents || []).map((student) => {
                  const account = accountMap.get(student.id);
                  const paymentStatus = paymentStatusForStudent(
                    student.id,
                    packageOrders,
                    payments || [],
                    paymentVerificationFailed
                  );

                  return (
                    <tr key={student.id}>
                      <td>
                        <strong>{student.full_name}</strong>
                      </td>
                      <td>{student.email}</td>
                      <td>{student.phone}</td>
                      <td>{account?.student_code || "Not created"}</td>
                      <td>
                        <span
                          className={
                            account?.is_active
                              ? styles.statusActive
                              : styles.statusNeutral
                          }
                        >
                          {!account
                            ? "No account"
                            : account.is_active
                              ? "Active"
                              : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <span className={styles.statusNeutral}>
                          {paymentStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <section className={styles.permissionPanel}>
        <div className={styles.permissionHeading}>
          <div>
            <p className={styles.kicker}>Psychometric access</p>
            <h3>Permission management</h3>
          </div>
          <form className={styles.permissionSearch} method="get">
            <label htmlFor="permission-search">Search students</label>
            <input
              id="permission-search"
              name="search"
              defaultValue={search}
              placeholder="Name, email or student ID"
            />
            <button type="submit">Search</button>
          </form>
        </div>

        <div className={styles.permissionTableWrap}>
          <table className={styles.permissionTable}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Psychometric Test &amp; Report Access</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const account = accountMap.get(student.id);
                const permission = permissionMap.get(student.id);
                const testGranted =
                  permission?.psychometric_test_access === true;
                const reportGranted =
                  permission?.psychometric_report_access === true;
                const bothGranted = testGranted && reportGranted;

                return (
                  <tr key={student.id}>
                    <td>
                      <strong>{student.full_name}</strong>
                      <small>
                        {student.email}
                        {account?.student_code
                          ? ` · ${account.student_code}`
                          : ""}
                      </small>
                    </td>
                    <td>
                      <span
                        className={
                          bothGranted ? styles.statusActive : styles.statusNeutral
                        }
                      >
                        {bothGranted
                          ? "Currently Granted"
                          : "Currently Revoked"}
                      </span>
                      {account && (
                        <form action={updatePsychometricPermission}>
                          <input type="hidden" name="studentId" value={student.id} />
                          <input
                            type="hidden"
                            name="action"
                            value={bothGranted ? "revoke" : "grant"}
                          />
                          <button type="submit" className={styles.permissionButton}>
                            {bothGranted ? "Revoke Access" : "Grant Access"}
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

export default function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <StudentsContent searchParams={searchParams} />
    </Suspense>
  );
}
