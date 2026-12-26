
"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "./requireAdminPage";
import { redirect } from "next/navigation";

function studentAccountRedirect(error: string): never {
  const params = new URLSearchParams({ studentAccountError: error });
  redirect(`/admin/dashboard/students?${params.toString()}`);
}

function sessionRedirect(error?: string, success?: string): never {
  const params = new URLSearchParams();
  if (error) params.set("sessionError", error);
  if (success) params.set("sessionSuccess", success);
  redirect(`/admin/dashboard/sessions?${params.toString()}`);
}

function validatedSession(formData: FormData) {
  const studentId = String(formData.get("studentId") || "").trim();
  const sessionTitle = String(formData.get("sessionTitle") || "").trim();
  const sessionType = String(formData.get("sessionType") || "").trim();
  const sessionDate = String(formData.get("sessionDate") || "").trim();
  const startTime = String(formData.get("startTime") || "").trim();
  const endTime = String(formData.get("endTime") || "").trim();
  const meetingType = String(formData.get("meetingType") || "").trim();
  const meetingLink = String(formData.get("meetingLink") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const sessionNotes = String(formData.get("sessionNotes") || "").trim();

  if (
    !studentId ||
    !sessionTitle ||
    !sessionType ||
    !sessionDate ||
    !startTime ||
    !endTime
  ) {
    throw new Error("Please complete all required session fields.");
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(sessionDate) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime)
  ) {
    throw new Error("Please enter a valid date and time.");
  }

  if (endTime <= startTime) {
    throw new Error("End time must be after start time.");
  }

  if (!["Online", "Offline"].includes(meetingType)) {
    throw new Error("Please select a valid meeting type.");
  }

  if (meetingType === "Online") {
    if (!meetingLink) {
      throw new Error("A meeting link is required for online sessions.");
    }

    try {
      const url = new URL(meetingLink);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error();
    } catch {
      throw new Error("Please enter a valid meeting link.");
    }
  } else if (!location) {
    throw new Error("A physical location is required for offline sessions.");
  }

  return {
    student_id: studentId,
    counsellor_id: null,
    session_title: sessionTitle,
    session_type: sessionType,
    session_date: sessionDate,
    start_time: startTime,
    end_time: endTime,
    meeting_type: meetingType,
    meeting_link: meetingType === "Online" ? meetingLink : null,
    location: meetingType === "Offline" ? location : null,
    session_notes: sessionNotes || null,
  };
}

export async function createSession(formData: FormData) {
  // Check Sessions permission before performing the action.
  const { supabase } = await requireAdminPage("sessions");

  try {
    const session = validatedSession(formData);

    const { error } = await supabase
      .from("student_sessions")
      .insert({ ...session, status: "upcoming" });

    if (error) throw new Error(error.message);
  } catch (error) {
    sessionRedirect(
      error instanceof Error ? error.message : "Could not create session."
    );
  }

  sessionRedirect(undefined, "Session created successfully.");
}

export async function updateSession(formData: FormData) {
  // Check Sessions permission before performing the action.
  const { supabase } = await requireAdminPage("sessions");

  const sessionId = String(formData.get("sessionId") || "").trim();
  const status = String(formData.get("status") || "").trim().toLowerCase();

  if (!sessionId) sessionRedirect("Session not found.");

  if (!["upcoming", "completed", "cancelled"].includes(status)) {
    sessionRedirect("Please select a valid session status.");
  }

  try {
    const session = validatedSession(formData);

    const { error } = await supabase
      .from("student_sessions")
      .update({ ...session, status })
      .eq("id", sessionId);

    if (error) throw new Error(error.message);
  } catch (error) {
    sessionRedirect(
      error instanceof Error ? error.message : "Could not update session."
    );
  }

  sessionRedirect(undefined, "Session updated successfully.");
}

export async function createStudentAccount(formData: FormData) {
  // Check Students permission before performing the action.
  await requireAdminPage("students");

  // Validate input.
  const studentId = String(formData.get("studentId") || "").trim();
  const studentCode = String(formData.get("studentCode") || "").trim();
  const password = String(formData.get("password") || "");

  if (!studentId || !studentCode || password.length < 8) {
    studentAccountRedirect(
      "Enter a Student ID and a password of at least 8 characters."
    );
  }

  const adminClient = createAdminClient();

  // Fetch student.
  const { data: student, error: studentError } = await adminClient
    .from("students")
    .select("id, full_name, email")
    .eq("id", studentId)
    .single();

  if (studentError || !student) {
    studentAccountRedirect("Student not found.");
  }

  if (!student.email) {
    studentAccountRedirect("This student does not have an email address.");
  }

  // Independently verify that the selected student has a paid package order
  // and a matching paid payment record.
  const { data: paidOrders, error: paidOrdersError } = await adminClient
    .from("package_orders")
    .select("id,student_id,payment_status")
    .eq("student_id", studentId)
    .eq("payment_status", "paid");

  if (paidOrdersError) {
    studentAccountRedirect("Could not verify the student's payment.");
  }

  const verifiedOrders = (paidOrders || []).filter(
    (order) =>
      order.id &&
      order.student_id === studentId &&
      order.payment_status === "paid"
  );

  if (verifiedOrders.length === 0) {
    studentAccountRedirect(
      "This student does not have a confirmed paid package order."
    );
  }

  const { data: orderPayments, error: paidPaymentsError } = await adminClient
    .from("payments")
    .select("order_id,payment_status")
    .in(
      "order_id",
      verifiedOrders.map((order) => order.id)
    );

  if (paidPaymentsError) {
    studentAccountRedirect("Could not verify the student's payment record.");
  }

  const refundedStatuses = new Set([
    "refunded",
    "refund",
    "partially_refunded",
  ]);
  const normalizeStatus = (value: string) =>
    value.trim().toLowerCase().replace(/[\s-]+/g, "_");

  const hasMatchingPaidPayment = verifiedOrders.some((order) => {
    const associatedPayments = (orderPayments || []).filter(
      (payment) => payment.order_id === order.id
    );

    return (
      !associatedPayments.some((payment) =>
        refundedStatuses.has(normalizeStatus(payment.payment_status))
      ) &&
      associatedPayments.some(
        (payment) => normalizeStatus(payment.payment_status) === "paid"
      )
    );
  });

  if (!hasMatchingPaidPayment) {
    studentAccountRedirect(
      "This student's package order does not have a confirmed paid payment record."
    );
  }

  // Check whether this student already has an account.
  const { data: existingStudentAccount, error: accountCheckError } =
    await adminClient
      .from("student_accounts")
      .select("id")
      .eq("student_id", studentId)
      .maybeSingle();

  if (accountCheckError) {
    studentAccountRedirect("Could not check existing student account.");
  }

  if (existingStudentAccount) {
    studentAccountRedirect("This student already has a login account.");
  }

  // Check whether Student ID is already used.
  const { data: existingCode, error: codeCheckError } = await adminClient
    .from("student_accounts")
    .select("id")
    .eq("student_code", studentCode)
    .maybeSingle();

  if (codeCheckError) {
    studentAccountRedirect("Could not verify Student ID.");
  }

  if (existingCode) {
    studentAccountRedirect(
      "This Student ID is already assigned to another account."
    );
  }

  // Check for duplicate student email.
  const { data: duplicateStudent, error: duplicateCheckError } =
    await adminClient
      .from("students")
      .select("id")
      .eq("email", student.email)
      .neq("id", studentId)
      .limit(1);

  if (duplicateCheckError) {
    studentAccountRedirect("Could not verify the student's email.");
  }

  if (duplicateStudent && duplicateStudent.length > 0) {
    studentAccountRedirect(
      "This email is associated with another student record. Please review it first."
    );
  }

  // Create the Auth account.
  const { data: authData, error: authError } =
    await adminClient.auth.admin.createUser({
      email: student.email,
      password,
      email_confirm: true,
    });

  if (authError || !authData.user) {
    if (authError?.message.toLowerCase().includes("already been registered")) {
      studentAccountRedirect(
        "This email already has a login account. Please verify the existing account instead of creating another."
      );
    }

    studentAccountRedirect(
      authError?.message || "Could not create login account."
    );
  }

  // Create student account mapping.
  const { error: insertError } = await adminClient
    .from("student_accounts")
    .insert({
      student_id: student.id,
      student_code: studentCode,
      auth_user_id: authData.user.id,
      is_active: true,
    });

  if (insertError) {
    // Roll back Auth user if account mapping fails.
    await adminClient.auth.admin.deleteUser(authData.user.id);

    studentAccountRedirect("Account creation failed: " + insertError.message);
  }

  redirect("/admin/dashboard/students?created=1");
}
