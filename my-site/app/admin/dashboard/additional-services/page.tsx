import { Suspense } from "react";
import LoadingScreen from "@/app/components/LoadingScreen";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../requireAdminPage";
import dashboardStyles from "../page.module.css";
import styles from "./page.module.css";
import { updateAdditionalService } from "./actions";
import AccessControl from "./AccessControl";
import FollowUpPackagesManager from "./FollowUpPackagesManager";

type SearchParams = {
  error?: string;
  success?: string;
};

type AdditionalService = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  follow_up_packages: { id: string; quantity: number; price: number; is_enabled: boolean }[];
};

type Purchase = {
  id: string;
  student_id: string;
  service_id: string;
  amount: number;
  currency: string;
  payment_mode: string;
  payment_status: string;
  provider_reference: string | null;
  demo_reference: string | null;
  purchase_snapshot: unknown;
  access_status: string;
  granted_at: string | null;
  granted_by: string | null;
  revoked_at: string | null;
  revoked_by: string | null;
  created_at: string;
  updated_at: string;
};

type Access = {
  id: string;
  student_id: string;
  service_id: string;
  is_granted: boolean;
  granted_at: string | null;
  granted_by: string | null;
  revoked_at: string | null;
  revoked_by: string | null;
  updated_at: string;
};

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

async function AdditionalServicesContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdminPage("additional_services");
  const messages = await searchParams;
  const adminClient = createAdminClient();

  const [
    servicesResult,
    purchasesResult,
    studentsResult,
    accountsResult,
    accessResult,
  ] = await Promise.all([
    adminClient
      .from("additional_services")
      .select("id,slug,name,description,price,is_available,sort_order,created_at,updated_at,follow_up_packages")
      .order("sort_order", { ascending: true }),
    adminClient
      .from("additional_service_purchases")
      .select(
        "id,student_id,service_id,amount,currency,payment_mode,payment_status,provider_reference,demo_reference,purchase_snapshot,access_status,granted_at,granted_by,revoked_at,revoked_by,created_at,updated_at"
      )
      .order("created_at", { ascending: false }),
    adminClient
      .from("students")
      .select("id,full_name")
      .order("full_name", { ascending: true }),
    adminClient
      .from("student_accounts")
      .select("student_id,student_code"),
    adminClient
      .from("additional_service_access")
      .select(
        "id,student_id,service_id,is_granted,granted_at,granted_by,revoked_at,revoked_by,updated_at"
      ),
  ]);

  if (
    servicesResult.error ||
    purchasesResult.error ||
    studentsResult.error ||
    accountsResult.error ||
    accessResult.error
  ) {
    const error =
      servicesResult.error ||
      purchasesResult.error ||
      studentsResult.error ||
      accountsResult.error ||
      accessResult.error;
    throw new Error(`Could not load Additional Services: ${error?.message}`);
  }

  const services = (servicesResult.data ?? []) as AdditionalService[];
  services.forEach((service) => {
    if (service.slug !== "follow-up-session" || !Array.isArray(service.follow_up_packages)) return;
    service.follow_up_packages = service.follow_up_packages.map((item) => ({
      id: item.id || `follow-up-${item.quantity}`,
      quantity: item.quantity,
      price: item.price,
      is_enabled: item.is_enabled !== false,
    }));
  });
  const purchases = (purchasesResult.data ?? []) as Purchase[];
  const students = (studentsResult.data ?? []) as {
    id: string;
    full_name: string;
  }[];
  const accounts = (accountsResult.data ?? []) as {
    student_id: string;
    student_code: string;
  }[];
  const accessRows = (accessResult.data ?? []) as Access[];

  const serviceMap = new Map(services.map((service) => [service.id, service]));
  const accountMap = new Map(
    accounts.map((account) => [account.student_id, account.student_code])
  );
  const studentMap = new Map(
    students.map((student) => [student.id, student.full_name])
  );
  const accessMap = new Map(
    accessRows.map((access) => [
      `${access.student_id}:${access.service_id}`,
      access,
    ])
  );

  return (
    <section className={dashboardStyles.section}>
      <div className={dashboardStyles.sectionHeading}>
        <div>
          <p className={dashboardStyles.kicker}>Admin management</p>
          <h2>Additional Services</h2>
        </div>
      </div>

      {messages.error && (
        <p className={dashboardStyles.alertError} role="alert">
          {messages.error}
        </p>
      )}
      {messages.success && (
        <p className={dashboardStyles.alertSuccess} role="status">
          {messages.success}
        </p>
      )}

      <h3>Service configuration</h3>
      {services.length === 0 ? (
        <p className={styles.empty}>No additional services found.</p>
      ) : (
        <div className={styles.servicesGrid}>
          {services.map((service) => (
            <form
              key={service.id}
              action={updateAdditionalService}
              className={styles.serviceCard}
            >
              <input type="hidden" name="serviceId" value={service.id} />
              <label>
                Name
                <input name="name" defaultValue={service.name} required />
              </label>
              <label>
                Description
                <textarea
                  name="description"
                  defaultValue={service.description ?? ""}
                />
              </label>
              <label>
                Price (₹)
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={service.price}
                  required
                />
              </label>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="isAvailable"
                  value="true"
                  defaultChecked={service.is_available}
                />
                Available
              </label>
              <button
                type="submit"
                className={dashboardStyles.primaryButton}
              >
                Save changes
              </button>
            </form>
          ))}
        </div>
      )}

      {services
        .filter((service) => service.slug === "follow-up-session")
        .map((service) => (
          <FollowUpPackagesManager
            key={service.id}
            serviceId={service.id}
            initialPackages={
              Array.isArray(service.follow_up_packages)
                ? service.follow_up_packages.map((item) => ({
                    id: item.id || `follow-up-${item.quantity}`,
                    quantity: item.quantity,
                    price: item.price,
                    is_enabled: item.is_enabled !== false,
                  }))
                : []
            }
          />
        ))}

      <h3>Student purchases</h3>
      {purchases.length === 0 ? (
        <p className={styles.empty}>No additional service purchases found.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Student ID</th>
                <th>Service</th>
                <th>Amount</th>
                <th>Purchase status</th>
                <th>Demo payment status</th>
                <th>Purchase date</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((purchase) => {
                const service = serviceMap.get(purchase.service_id);
                const access = accessMap.get(
                  `${purchase.student_id}:${purchase.service_id}`
                );
                const accessStatus = access?.is_granted
                  ? "Granted"
                  : access?.revoked_at
                    ? "Revoked"
                    : "Locked";
                return (
                  <tr key={purchase.id}>
                    <td>{studentMap.get(purchase.student_id) || "Unknown student"}</td>
                    <td>{accountMap.get(purchase.student_id) || "—"}</td>
                    <td>{service?.name || "Unknown service"}</td>
                    <td>{formatPrice(purchase.amount, purchase.currency)}</td>
                    <td>{purchase.payment_status || "—"} — Access: {purchase.access_status || "—"} / Current: {accessStatus}</td>
                    <td>
                      {purchase.payment_mode || "—"}
                      {purchase.demo_reference
                        ? ` — Ref: ${purchase.demo_reference}`
                        : ""}
                    </td>
                    <td>{formatDate(purchase.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <h3>Individual access management</h3>
      {students.length === 0 || services.length === 0 ? (
        <p className={styles.empty}>Students or services are unavailable.</p>
      ) : (
        <div className={styles.accessGrid}>
          {students.map((student) => (
            <article className={styles.studentAccessCard} key={student.id}>
              <h3>{student.full_name}</h3>
              <p>Student ID: {accountMap.get(student.id) || "—"}</p>

              {services.map((service) => {
                const access = accessMap.get(`${student.id}:${service.id}`);
                return (
                  <AccessControl
                    key={service.id}
                    studentId={student.id}
                    serviceId={service.id}
                    serviceName={service.name}
                    initiallyGranted={access?.is_granted === true}
                  />
                );
              })}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default async function AdditionalServicesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <AdditionalServicesContent searchParams={searchParams} />
    </Suspense>
  );
}
