
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import LoadingScreen from "@/app/components/LoadingScreen";
import styles from "./page.module.css";
import { logoutStudent } from "./actions";
import AdditionalServicesSection from "./AdditionalServicesSection";

function Icon({ name }: { name: "home" | "profile" | "package" | "additional-services" | "sessions" | "reports" | "notifications" | "logout" }) {
  const paths = {
    home: <><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M9.5 20v-6h5v6"/></>,
    profile: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4.2 3.3-6.3 7.5-6.3s6.7 2.1 7.5 6.3"/></>,
    package: <><path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></>,
    "additional-services": <><path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="9"/></>,
    sessions: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="m9 15 2 2 4-4"/></>,
    reports: <><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v5h4M8 12h8M8 16h8"/></>,
    notifications: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    logout: <><path d="M10 4H4v16h6"/><path d="M14 8l4 4-4 4M8 12h10"/></>,
  };

  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function NavItem({ href, icon, label, active = false }: { href: string; icon: Parameters<typeof Icon>[0]["name"]; label: string; active?: boolean }) {
  return (
    <a className={`${styles.navItem} ${active ? styles.active : ""}`} href={href}>
      <Icon name={icon} />
      <span>{label}</span>
    </a>
  );
}

type PackageOrder = {
  id: string;
  order_reference: string;
  package_name: string;
  original_price: number | string;
  discount_percentage: number | string;
  final_price: number | string;
  registration_status: string;
  payment_status: string;
  payment_mode: string | null;
  created_at: string;
};

type PackagePayment = {
  id: string;
  order_id: string;
  amount: number | string;
  payment_method: string | null;
  payment_status: string;
  is_demo: boolean;
  transaction_reference: string | null;
  created_at: string;
};

type StudentSession = {
  id: string;
  student_id: string;
  session_title: string;
  session_type: string;
  session_date: string;
  start_time: string;
  end_time: string;
  meeting_type: string;
  meeting_link: string | null;
  location: string | null;
  session_notes: string | null;
  status: string;
};

type StudentReport = {
  id: string;
  title: string;
  description: string | null;
  file_name: string;
  file_size: number;
  created_at: string;
};

type AdditionalService = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  is_available: boolean;
  follow_up_packages?: { id: string; quantity: number; price: number; is_enabled: boolean }[];
};

type AdditionalServiceAccess = {
  service_id: string;
  is_granted: boolean;
};

type AdditionalServicePurchase = {
  id: string;
  service_id: string;
  amount: number;
  currency: string;
  payment_status: string;
  access_status: string;
  purchase_snapshot: unknown;
  created_at: string;
};

function formatPrice(value: number | string) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(amount)}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function formatSessionDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function formatTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return value;
  const date = new Date(2000, 0, 1, hours, minutes);
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).format(date);
}

function formatFileSize(size: number) {
  if (!Number.isFinite(size) || size <= 0) return "0 KB";
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function formatStatus(value: string) {
  return value
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizeStatus(value: string) {
  return value.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function paymentStatusLabel(orderStatus: string, payments: PackagePayment[], orderPaymentMode: string | null = null) {
  const normalizedOrderStatus = normalizeStatus(orderStatus);
  const successfulStatuses = new Set(["paid", "success", "succeeded", "successful", "verified", "completed", "captured"]);
  const pendingStatuses = new Set(["pending", "processing", "initiated", "created"]);
  const failedStatuses = new Set(["failed", "cancelled", "canceled", "declined", "error"]);
  const refundedStatuses = new Set(["refunded", "refund", "partially_refunded"]);

  if (refundedStatuses.has(normalizedOrderStatus) || payments.some((payment) => refundedStatuses.has(normalizeStatus(payment.payment_status)))) {
    return "Refunded";
  }

  const realPayments = payments.filter((payment) => !payment.is_demo);
  const hasDemoPayment = payments.some((payment) => payment.is_demo) || normalizeStatus(orderPaymentMode || "") === "demo";
  if (hasDemoPayment && realPayments.length === 0) {
    if (failedStatuses.has(normalizedOrderStatus) || payments.some((payment) => failedStatuses.has(normalizeStatus(payment.payment_status)))) {
      return "Payment Failed";
    }
    return "Payment Pending";
  }

  if (realPayments.some((payment) => successfulStatuses.has(normalizeStatus(payment.payment_status))) &&
      successfulStatuses.has(normalizedOrderStatus)) {
    return "Paid";
  }

  if (successfulStatuses.has(normalizedOrderStatus) && realPayments.length === 0 && !hasDemoPayment) {
    return "Paid";
  }

  if (failedStatuses.has(normalizedOrderStatus) || realPayments.some((payment) => failedStatuses.has(normalizeStatus(payment.payment_status)))) {
    return "Payment Failed";
  }

  if (pendingStatuses.has(normalizedOrderStatus) || realPayments.some((payment) => pendingStatuses.has(normalizeStatus(payment.payment_status))) || realPayments.length === 0) {
    return "Payment Pending";
  }

  return formatStatus(orderStatus);
}

async function DashboardContent() {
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
    .select("student_id, student_code, is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!account || !account.is_active) {
    await supabase.auth.signOut();
    redirect("/student/login");
  }

  const { data: student, error } = await adminClient
    .from("students")
    .select(
      "full_name, email, phone, education_level, school_name, city, state"
    )
    .eq("id", account.student_id)
    .single();

  if (error || !student) {
    redirect("/student/login");
  }

  const { data: packageOrders } = await adminClient
    .from("package_orders")
    .select(
      "id, order_reference, package_name, original_price, discount_percentage, final_price, registration_status, payment_status, payment_mode, created_at"
    )
    .eq("student_id", account.student_id)
    .order("created_at", { ascending: false });

  const orders = (packageOrders || []) as PackageOrder[];
  let payments: PackagePayment[] = [];

  if (orders.length > 0) {
    const { data: paymentRows } = await adminClient
      .from("payments")
      .select(
        "id, order_id, amount, payment_method, payment_status, is_demo, transaction_reference, created_at"
      )
      .in("order_id", orders.map((order) => order.id))
      .order("created_at", { ascending: false });

    payments = (paymentRows || []) as PackagePayment[];
  }

  const { data: sessionRows, error: sessionError } = await adminClient
    .from("student_sessions")
    .select("id, student_id, session_title, session_type, session_date, start_time, end_time, meeting_type, meeting_link, location, session_notes, status")
    .eq("student_id", account.student_id)
    .order("session_date", { ascending: true });

  if (sessionError) {
    console.error("Student session fetch failed", {
      code: sessionError.code,
      message: sessionError.message,
      details: sessionError.details,
      hint: sessionError.hint,
      studentId: account.student_id,
    });
  }

  const sessions = (sessionRows || []) as StudentSession[];
  const upcomingSessions = sessions.filter((session) => session.status?.toLowerCase().trim() === "upcoming");
  const completedSessions = sessions.filter((session) => session.status?.toLowerCase().trim() === "completed");

  const { data: reportRows, error: reportError } = await adminClient
    .from("student_reports")
    .select("id, title, description, file_name, file_size, created_at")
    .eq("student_id", account.student_id)
    .order("created_at", { ascending: false });
  const reports = (reportRows || []) as StudentReport[];

  const { data: psychometricPermissions } = await adminClient
    .from("student_psychometric_permissions")
    .select("psychometric_test_access, psychometric_report_access")
    .eq("student_id", account.student_id)
    .maybeSingle();

  const testAccess =
    psychometricPermissions?.psychometric_test_access === true;
  const reportAccess =
    psychometricPermissions?.psychometric_report_access === true;

  const { data: additionalServices } = await adminClient
    .from("additional_services")
    .select("id,slug,name,description,price,is_available,follow_up_packages")
    .order("sort_order", { ascending: true });

  const { data: additionalAccessRows } = await adminClient
    .from("additional_service_access")
    .select("service_id,is_granted")
    .eq("student_id", account.student_id);

  const { data: additionalPurchaseRows } = await adminClient
    .from("additional_service_purchases")
    .select("id,service_id,amount,currency,payment_status,access_status,purchase_snapshot,created_at")
    .eq("student_id", account.student_id)
    .order("created_at", { ascending: false });

  const additionalServicesList = ((additionalServices || []) as AdditionalService[]).map(
    (service) => ({
      ...service,
      follow_up_packages: Array.isArray(service.follow_up_packages)
        ? service.follow_up_packages.map((item) => ({
            id: item.id || `follow-up-${item.quantity}`,
            quantity: item.quantity,
            price: item.price,
            is_enabled: item.is_enabled !== false,
          }))
        : [],
    })
  );
  const additionalAccess = new Map(
    ((additionalAccessRows || []) as AdditionalServiceAccess[]).map((access) => [
      access.service_id,
      access.is_granted === true,
    ])
  );
  const additionalPurchases = (additionalPurchaseRows || []) as AdditionalServicePurchase[];
  const purchasedServiceIds = new Set(
    additionalPurchases
      .filter(
        (purchase) =>
          ["paid", "captured", "succeeded", "successful", "completed"].includes(
            purchase.payment_status?.toLowerCase()
          ) && purchase.access_status?.toLowerCase() === "granted"
      )
      .map((purchase) => purchase.service_id)
  );

  const firstName = student.full_name?.trim().split(/\s+/)[0] || "Student";

  return (
    <main className={styles.dashboard}>
      <aside className={styles.sidebar}>
        <a className={styles.brand} href="/about" aria-label="Career Colors About page">
          <img src="/images/career color logo.png" alt="CareerColours" />
        </a>
        <nav className={styles.nav} aria-label="Student dashboard">
          <NavItem href="#overview" icon="home" label="Overview" active />
          <NavItem href="#profile" icon="profile" label="My Profile" />
          <NavItem href="#package" icon="package" label="My Package" />
          <NavItem href="#sessions" icon="sessions" label="My Sessions" />
          <NavItem href="#reports" icon="reports" label="My Reports" />
          <NavItem href="#notifications" icon="notifications" label="Notifications" />
          <NavItem href="#additional-services" icon="additional-services" label="Additional Services" />
        </nav>
        <form action={logoutStudent} className={styles.logoutForm}>
          <button type="submit" className={styles.logout}>
            <Icon name="logout" />
            <span>Logout</span>
          </button>
        </form>
      </aside>

      <div className={styles.workspace}>
        <header className={styles.mobileHeader}>
          <a className={styles.mobileBrand} href="/about" aria-label="Career Colors About page">
            <img src="/images/career color logo.png" alt="CareerColours" />
          </a>
          <details className={styles.mobileMenu}>
            <summary aria-label="Open dashboard menu">Menu</summary>
            <nav>
              <a href="#overview">Overview</a>
              <a href="#profile">My Profile</a>
              <a href="#package">My Package</a>
              <a href="#sessions">My Sessions</a>
              <a href="#reports">My Reports</a>
              <a href="#notifications">Notifications</a>
              <a href="#additional-services">Additional Services</a>
              <form action={logoutStudent} className={styles.mobileLogoutForm}>
                <button type="submit">Logout</button>
              </form>
            </nav>
          </details>
        </header>

        <div className={styles.content}>
          <section className={styles.welcome} id="overview">
            <div>
              <p className={styles.kicker}>Student portal</p>
              <h1>Welcome, {firstName}.</h1>
              <p>Here is your Career Colors student overview.</p>
            </div>
            <div className={styles.studentId}>
              <span>Student ID</span>
              <strong>{account.student_code}</strong>
            </div>
          </section>

          <section className={styles.profileCard} id="profile">
            <div className={styles.profileHeading}>
              <div className={styles.avatar} aria-hidden="true">{firstName.charAt(0).toUpperCase()}</div>
              <div>
                <p className={styles.kicker}>My Profile</p>
                <h2>{student.full_name}</h2>
              </div>
            </div>
            <dl className={styles.profileGrid}>
              <div><dt>Student ID</dt><dd>{account.student_code}</dd></div>
              <div><dt>Email</dt><dd>{student.email}</dd></div>
              <div><dt>Phone</dt><dd>{student.phone || "Not provided"}</dd></div>
              <div><dt>Education</dt><dd>{student.education_level || "Not provided"}</dd></div>
              <div><dt>School</dt><dd>{student.school_name || "Not provided"}</dd></div>
              <div><dt>City</dt><dd>{student.city || "Not provided"}</dd></div>
              <div><dt>State</dt><dd>{student.state || "Not provided"}</dd></div>
            </dl>
          </section>

          <section className={styles.sectionGrid} aria-label="Student services">
            <section className={styles.packageSection} id="package">
              <div className={styles.packageHeading}>
                <div className={styles.cardIcon}><Icon name="package" /></div>
                <div>
                  <p className={styles.cardLabel}>My Package</p>
                  <h2>Package details</h2>
                </div>
              </div>

              {orders.length === 0 ? (
                <p className={styles.emptyPackage}>No package has been assigned to this account.</p>
              ) : (
                <div className={styles.orders}>
                  {orders.map((order) => {
                    const orderPayments = payments.filter((payment) => payment.order_id === order.id);
                    const paymentLabel = paymentStatusLabel(order.payment_status, orderPayments, order.payment_mode);
                    const hasDemoPayment = orderPayments.some((payment) => payment.is_demo) || normalizeStatus(order.payment_mode || "") === "demo";

                    return (
                      <article className={styles.orderCard} key={order.id}>
                        <div className={styles.orderSummary}>
                          <div>
                            <p className={styles.kicker}>Selected package</p>
                            <h3>{order.package_name}</h3>
                            <p className={styles.orderReference}>Order reference: {order.order_reference}</p>
                          </div>
                          <span className={styles.statusBadge}>{paymentLabel}</span>
                        </div>

                        <div className={styles.packageDetails}>
                          <dl className={styles.priceGrid}>
                            <div><dt>Original price</dt><dd>{formatPrice(order.original_price)}</dd></div>
                            <div><dt>Discount</dt><dd>{order.discount_percentage}%</dd></div>
                            <div><dt>Final package price</dt><dd className={styles.finalPrice}>{formatPrice(order.final_price)}</dd></div>
                          </dl>
                          <dl className={styles.orderMeta}>
                            <div><dt>Order date</dt><dd>{formatDate(order.created_at)}</dd></div>
                            <div><dt>Registration status</dt><dd>{formatStatus(order.registration_status)}</dd></div>
                            <div><dt>Payment status</dt><dd>{paymentLabel}</dd></div>
                            <div><dt>Payment method</dt><dd>{orderPayments[0]?.payment_method || order.payment_mode || "Not provided"}</dd></div>
                          </dl>
                        </div>

                        <div className={styles.paymentDetails}>
                          <div className={styles.paymentHeading}>
                            <h4>Payment information</h4>
                            {hasDemoPayment && <span className={styles.demoBadge}>Demo Transaction</span>}
                          </div>
                          {orderPayments.length === 0 ? (
                            <p className={styles.paymentEmpty}>No payment record available.</p>
                          ) : (
                            <div className={styles.paymentRows}>
                              {orderPayments.map((payment) => (
                                <div className={styles.paymentRow} key={payment.id}>
                                  <div><dt>Amount</dt><dd>{formatPrice(payment.amount)}</dd></div>
                                  <div><dt>Method</dt><dd>{payment.payment_method || order.payment_mode || "Not provided"}</dd></div>
                                  <div><dt>Status</dt><dd>{formatStatus(payment.payment_status)}</dd></div>
                                  <div><dt>Date</dt><dd>{formatDate(payment.created_at)}</dd></div>
                                  {payment.transaction_reference && <div><dt>Reference</dt><dd>{payment.transaction_reference}</dd></div>}
                                  {payment.is_demo && <div><dt>Transaction type</dt><dd>Demo Transaction</dd></div>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
              <div className={styles.additionalPurchaseHistory}>
                <h3>Additional Services Purchase History</h3>
                {additionalPurchases.length === 0 ? (
                  <p className={styles.paymentEmpty}>No additional service purchases yet.</p>
                ) : (
                  <div className={styles.additionalPurchaseRows}>
                    {additionalPurchases.map((purchase) => {
                      const service = additionalServicesList.find(
                        (item) => item.id === purchase.service_id
                      );
                      const snapshot =
                        purchase.purchase_snapshot &&
                        typeof purchase.purchase_snapshot === "object"
                          ? (purchase.purchase_snapshot as Record<string, unknown>)
                          : {};
                      const quantity =
                        typeof snapshot.quantity === "number"
                          ? snapshot.quantity
                          : 1;
                      return (
                        <div className={styles.additionalPurchaseRow} key={purchase.id}>
                          <div>
                            <strong>{service?.name || "Additional Service"}</strong>
                            {service?.slug === "follow-up-session" && (
                              <span>Quantity: {quantity}</span>
                            )}
                          </div>
                          <div>
                            <dt>Amount</dt>
                            <dd>{formatPrice(purchase.amount)}</dd>
                          </div>
                          <div>
                            <dt>Payment status</dt>
                            <dd>{formatStatus(purchase.payment_status)}</dd>
                          </div>
                          <div>
                            <dt>Purchase date</dt>
                            <dd>{formatDate(purchase.created_at)}</dd>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
            <section className={styles.sessionsSection} id="sessions">
              <div className={styles.sessionsHeading}>
                <div className={styles.cardIcon}><Icon name="sessions" /></div>
                <div>
                  <p className={styles.cardLabel}>My Sessions</p>
                  <h2>Sessions</h2>
                </div>
              </div>

              {sessionError ? (
                <p className={styles.sessionFetchError} role="alert">
                  Sessions could not be loaded: {sessionError.message}
                  {sessionError.code ? ` (${sessionError.code})` : ""}
                </p>
              ) : (
                <div className={styles.sessionGroups}>
                  <section className={styles.sessionGroup} aria-labelledby="upcoming-sessions-heading">
                    <div className={styles.sessionGroupHeading}>
                      <h3 id="upcoming-sessions-heading">Upcoming sessions</h3>
                      <span>{upcomingSessions.length}</span>
                    </div>
                    {upcomingSessions.length === 0 ? (
                      <p className={styles.sessionEmpty}>You have no upcoming sessions.</p>
                    ) : (
                      <div className={styles.sessionCards}>
                        {upcomingSessions.map((session) => (
                          <article className={styles.sessionCard} key={session.id}>
                            <div className={styles.sessionCardTop}>
                              <div>
                                <p className={styles.kicker}>{session.session_type}</p>
                                <h4>{session.session_title}</h4>
                              </div>
                              <span className={styles.sessionStatus}>Upcoming</span>
                            </div>
                            <dl className={styles.sessionMeta}>
                              <div><dt>Date</dt><dd>{formatSessionDate(session.session_date)}</dd></div>
                              <div><dt>Time</dt><dd>{formatTime(session.start_time)}–{formatTime(session.end_time)}</dd></div>
                              <div><dt>Meeting type</dt><dd>{session.meeting_type}</dd></div>
                              {session.meeting_type?.toLowerCase() === "online" && session.meeting_link && (
                                <div><dt>Meeting link</dt><dd><a href={session.meeting_link} target="_blank" rel="noreferrer">Join meeting</a></dd></div>
                              )}
                              {session.meeting_type?.toLowerCase() === "offline" && session.location && (
                                <div><dt>Location</dt><dd>{session.location}</dd></div>
                              )}
                            </dl>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className={styles.sessionGroup} aria-labelledby="completed-sessions-heading">
                    <div className={styles.sessionGroupHeading}>
                      <h3 id="completed-sessions-heading">Completed sessions</h3>
                      <span>{completedSessions.length}</span>
                    </div>
                    {completedSessions.length === 0 ? (
                      <p className={styles.sessionEmpty}>You have no completed sessions.</p>
                    ) : (
                      <div className={styles.sessionCards}>
                        {completedSessions.map((session) => (
                          <article className={styles.sessionCard} key={session.id}>
                            <div className={styles.sessionCardTop}>
                              <div>
                                <p className={styles.kicker}>{session.session_type}</p>
                                <h4>{session.session_title}</h4>
                              </div>
                              <span className={`${styles.sessionStatus} ${styles.completedStatus}`}>Completed</span>
                            </div>
                            <dl className={styles.sessionMeta}>
                              <div><dt>Date</dt><dd>{formatSessionDate(session.session_date)}</dd></div>
                              {session.session_notes && <div className={styles.sessionNotes}><dt>Session notes</dt><dd>{session.session_notes}</dd></div>}
                            </dl>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              )}
            </section>
            <section className={styles.reportsSection} id="reports">
              <div className={styles.reportsHeading}>
                <div className={styles.cardIcon}><Icon name="reports" /></div>
                <div>
                  <p className={styles.cardLabel}>My Reports</p>
                  <h2>Reports</h2>
                </div>
              </div>
                {(!testAccess || !reportAccess) && (
                  <p className={styles.permissionNotice}>
                    Your psychometric test and report are currently locked. Please wait until your administrator grants you access.
                  </p>
                )}
                <div className={styles.psychometricAccessGrid}>
                  <article className={`${styles.psychometricAccessCard} ${testAccess ? "" : styles.accessLocked}`}>
                    <p className={styles.kicker}>{testAccess ? "Access Granted" : "🔒 Access Restricted"}</p>
                    <h3>Take Psychometric Test</h3>
                    <p>Complete your psychometric assessment.</p>
                    {testAccess ? (
                      <a
                        className={styles.accessButton}
                        href="/student/dashboard/psychometric-test"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Take Test <b aria-hidden="true">↗</b>
                      </a>
                    ) : (
                      <button className={styles.accessButton} type="button" disabled>
                        Take Test
                      </button>
                    )}
                  </article>
                  <article className={`${styles.psychometricAccessCard} ${reportAccess ? "" : styles.accessLocked}`}>
                    <p className={styles.kicker}>{reportAccess ? "Access Granted" : "🔒 Access Restricted"}</p>
                    <h3>View Psychometric Report</h3>
                    <p>Access your psychometric assessment report.</p>
                    {reportAccess && reports.length > 0 ? (
                      <a
                        className={styles.accessButton}
                        href={`/student/dashboard/reports/${reports[0].id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Report <b aria-hidden="true">↗</b>
                      </a>
                    ) : (
                      <button className={styles.accessButton} type="button" disabled>
                        View Report
                      </button>
                    )}
                  </article>
                </div>
              {reportError ? (
                <p className={styles.reportFetchError} role="alert">Your reports could not be loaded right now.</p>
                ) : !reportAccess || reports.length === 0 ? (
                <div className={styles.reportEmpty}>
                  <strong>No reports available yet</strong>
                    <p>{reportAccess ? "When Career Colors shares a report with you, it will appear here." : "Report access is controlled by your administrator."}</p>
                </div>
              ) : (
                <div className={styles.reportCards}>
                  {reports.map((report) => (
                    <article className={styles.reportCard} key={report.id}>
                      <div>
                        <p className={styles.kicker}>PDF report</p>
                        <h3>{report.title}</h3>
                        {report.description && <p>{report.description}</p>}
                        <dl className={styles.reportMeta}>
                          <div><dt>Uploaded</dt><dd>{formatDate(report.created_at)}</dd></div>
                          <div><dt>File</dt><dd>{report.file_name} · {formatFileSize(report.file_size)}</dd></div>
                        </dl>
                      </div>
                      <div className={styles.reportActions}>
                        <a href={`/student/dashboard/reports/${report.id}`} target="_blank" rel="noreferrer">Open report</a>
                        <a href={`/student/dashboard/reports/${report.id}?download=1`}>Download</a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </section>

          <section className={styles.notifications} id="notifications">
            <div className={styles.notificationTitle}>
              <div className={styles.cardIcon}><Icon name="notifications" /></div>
              <div>
                <p className={styles.kicker}>Notifications</p>
                <h2>Updates</h2>
              </div>
            </div>
            <p className={styles.emptyNote}>No new notifications.</p>
          </section>

          <AdditionalServicesSection
            services={additionalServicesList}
            purchasePermission={Object.fromEntries(
              additionalServicesList.map((service) => [
                service.id,
                additionalAccess.get(service.id) === true,
              ])
            )}
            purchasedServiceIds={Array.from(purchasedServiceIds)}
            studentName={student.full_name}
            studentEmail={student.email}
          />
        </div>
      </div>
    </main>
  );
}

export default function StudentDashboard() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <DashboardContent />
    </Suspense>
  );
}
