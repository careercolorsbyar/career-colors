
import { NextResponse, connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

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
  }>
) {
  const studentOrders = orders
    .filter((order) => order.student_id === studentId)
    .sort((a, b) =>
      String(b.created_at).localeCompare(String(a.created_at))
    );

  const refundedStatuses = new Set([
    "refunded",
    "refund",
    "partially_refunded",
  ]);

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
      .sort((a, b) =>
        String(b.created_at).localeCompare(String(a.created_at))
      );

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
    .sort((a, b) =>
      String(b.created_at).localeCompare(String(a.created_at))
    )[0];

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

function csvCell(value: unknown) {
  let text = value == null ? "" : String(value);

  // Protect spreadsheet users from formula injection.
  if (/^[\u0009\u000A\u000D ]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

function uniqueValues(values: string[]) {
  return [
    ...new Set(
      values.map((value) => value.trim()).filter(Boolean)
    ),
  ];
}

export async function GET() {
  await connection();

  try {
    // Authenticate the request before accessing admin data.
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    // Apply the same admin and Students permission checks as the page.
    const { data: admin, error: adminError } = await supabase
      .from("admins")
      .select("user_id, role, permissions, is_active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !admin || !admin.is_active) {
      return NextResponse.json(
        { error: "Active admin access required." },
        { status: 403 }
      );
    }

    const permissions = admin.permissions as {
      students?: boolean;
    } | null;

    if (
      admin.role !== "main_admin" &&
      permissions?.students !== true
    ) {
      return NextResponse.json(
        { error: "Students permission required." },
        { status: 403 }
      );
    }

    // Only use the service-role client after authorization.
    const adminClient = createAdminClient();

    const { data: students, error: studentsError } =
      await adminClient
        .from("students")
        .select(
          "id,full_name,email,phone,education_level,school_name,city,state,created_at"
        )
        .order("created_at", { ascending: false });

    if (studentsError) throw studentsError;

    const studentRows = students || [];
    const studentIds = studentRows.map((student) => student.id);

    const headers = [
      "Student ID",
      "Student Name",
      "Email",
      "Phone Number",
      "Education Level",
      "School Name",
      "City",
      "State",
      "Registration Date",
      "Payment Status",
      "Package Name",
      "Account Status",
      "Additional Services",
      "Sessions",
      "Remarks",
    ];

    if (studentIds.length === 0) {
      const csv =
        "\uFEFF" +
        [headers.map(csvCell).join(",")].join("\r\n");

      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition":
            'attachment; filename="career-colors-students.csv"',
          "Cache-Control": "no-store",
        },
      });
    }

    const [
      accountsResult,
      ordersResult,
      sessionsResult,
      purchasesResult,
      accessResult,
      servicesResult,
    ] = await Promise.all([
      adminClient
        .from("student_accounts")
        .select("student_id,student_code,is_active")
        .in("student_id", studentIds),

      adminClient
        .from("package_orders")
        .select(
          "id,student_id,package_name,payment_status,created_at"
        )
        .in("student_id", studentIds),

      adminClient
        .from("student_sessions")
        .select(
          "student_id,session_title,session_type,session_date,start_time,end_time,meeting_type,location,status"
        )
        .in("student_id", studentIds)
        .order("session_date", { ascending: false }),

      adminClient
        .from("additional_service_purchases")
        .select(
          "student_id,service_id,payment_status,access_status,created_at"
        )
        .in("student_id", studentIds),

      adminClient
        .from("additional_service_access")
        .select("student_id,service_id,is_granted,revoked_at")
        .in("student_id", studentIds),

      adminClient
        .from("additional_services")
        .select("id,name"),
    ]);

    const queryErrors = [
      accountsResult.error,
      ordersResult.error,
      sessionsResult.error,
      purchasesResult.error,
      accessResult.error,
      servicesResult.error,
    ].filter(Boolean);

    if (queryErrors.length > 0) {
      throw new Error(
        "One or more student export queries failed."
      );
    }

    const accounts = accountsResult.data || [];
    const orders = ordersResult.data || [];
    const sessions = sessionsResult.data || [];
    const purchases = purchasesResult.data || [];
    const accesses = accessResult.data || [];
    const services = servicesResult.data || [];

    const { data: payments, error: paymentsError } =
      orders.length > 0
        ? await adminClient
            .from("payments")
            .select("order_id,payment_status,created_at")
            .in(
              "order_id",
              orders.map((order) => order.id)
            )
        : { data: [], error: null };

    if (paymentsError) {
      throw new Error(
        "Payment verification data could not be loaded."
      );
    }

    const serviceMap = new Map(
      services.map((service) => [service.id, service.name])
    );

    const rows = studentRows.map((student) => {
      const account = accounts.find(
        (item) => item.student_id === student.id
      );

      const studentOrders = orders.filter(
        (order) => order.student_id === student.id
      );

      const packageNames = uniqueValues(
        studentOrders.map((order) => order.package_name || "")
      );

      const studentPurchases = purchases.filter(
        (purchase) => purchase.student_id === student.id
      );

      const studentAccesses = accesses.filter(
        (access) => access.student_id === student.id
      );

      const additionalServiceIds = uniqueValues([
        ...studentPurchases.map((purchase) => purchase.service_id),
        ...studentAccesses.map((access) => access.service_id),
      ]);

      const additionalServices = additionalServiceIds.map(
        (serviceId) => {
          const serviceName =
            serviceMap.get(serviceId) || "Unknown service";

          const purchase = studentPurchases
            .filter((item) => item.service_id === serviceId)
            .sort((a, b) =>
              String(b.created_at).localeCompare(
                String(a.created_at)
              )
            )[0];

          const access = studentAccesses.find(
            (item) => item.service_id === serviceId
          );

          const accessStatus = access?.is_granted
            ? "Granted"
            : access?.revoked_at
              ? "Revoked"
              : "Locked";

          const payment = purchase?.payment_status
            ? `Payment: ${purchase.payment_status}`
            : "";

          return [
            serviceName,
            payment,
            `Access: ${accessStatus}`,
          ]
            .filter(Boolean)
            .join(" - ");
        }
      );

      const studentSessions = sessions
        .filter((session) => session.student_id === student.id)
        .map((session) => {
          const time = [
            session.start_time,
            session.end_time,
          ]
            .filter(Boolean)
            .join(" - ");

          return [
            session.session_title,
            session.session_type,
            session.session_date,
            time,
            session.meeting_type,
            session.status,
            session.location,
          ]
            .filter(
              (value) =>
                value !== null &&
                value !== undefined &&
                String(value).trim() !== ""
            )
            .join(" | ");
        });

      return [
        account?.student_code || "",
        student.full_name || "",
        student.email || "",
        student.phone || "",
        student.education_level || "",
        student.school_name || "",
        student.city || "",
        student.state || "",
        student.created_at || "",
        paymentStatusForStudent(
          student.id,
          orders,
          payments || []
        ),
        packageNames.join("; "),
        !account
          ? "No account"
          : account.is_active
            ? "Active"
            : "Inactive",
        additionalServices.join("; "),
        studentSessions.join("\n"),
        "",
      ];
    });

    const csv =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n");

    const date = new Date().toISOString().slice(0, 10);

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          `attachment; filename="career-colors-students-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Student CSV export failed:", error);

    return NextResponse.json(
      {
        error:
          "The student CSV export could not be generated.",
      },
      { status: 500 }
    );
  }
}
