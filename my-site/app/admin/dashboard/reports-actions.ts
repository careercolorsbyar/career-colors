
"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "./requireAdminPage";

const REPORT_BUCKET = "student-reports";

function reportRedirect(error?: string, success?: string): never {
  const params = new URLSearchParams();

  if (error) params.set("reportError", error);
  if (success) params.set("reportSuccess", success);

  redirect(`/admin/dashboard/reports?${params.toString()}`);
}

async function requireReportAdmin() {
  // Verify authentication, active status and Reports permission.
  await requireAdminPage("reports");

  return createAdminClient();
}

function reportFile(formData: FormData) {
  const file = formData.get("reportFile");

  if (!(file instanceof File)) {
    throw new Error("Please select a PDF report.");
  }

  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new Error("Only PDF reports can be uploaded.");
  }

  if (file.size === 0) {
    throw new Error("The selected PDF is empty.");
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error("The PDF must be 15 MB or smaller.");
  }

  return file;
}

export async function uploadReport(formData: FormData) {
  // Keep permission verification outside the operation error handler.
  const adminClient = await requireReportAdmin();

  try {
    const studentId = String(formData.get("studentId") || "").trim();
    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();

    const file = reportFile(formData);

    if (!studentId || !title) {
      throw new Error("Please select a student and enter a report title.");
    }

    const { data: student, error: studentError } = await adminClient
      .from("students")
      .select("id")
      .eq("id", studentId)
      .maybeSingle();

    if (studentError || !student) {
      throw new Error("Student not found.");
    }

    const reportId = crypto.randomUUID();
    const storagePath = `${studentId}/${reportId}.pdf`;

    const { error: uploadError } = await adminClient.storage
      .from(REPORT_BUCKET)
      .upload(storagePath, await file.arrayBuffer(), {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { error: insertError } = await adminClient
      .from("student_reports")
      .insert({
        student_id: studentId,
        title,
        description: description || null,
        storage_path: storagePath,
        file_name: file.name,
        file_type: "application/pdf",
        file_size: file.size,
      });

    if (insertError) {
      await adminClient.storage
        .from(REPORT_BUCKET)
        .remove([storagePath]);

      throw new Error(insertError.message);
    }
  } catch (error) {
    reportRedirect(
      error instanceof Error
        ? error.message
        : "Could not upload report."
    );
  }

  reportRedirect(undefined, "Report uploaded successfully.");
}

export async function replaceReport(formData: FormData) {
  const adminClient = await requireReportAdmin();

  try {
    const reportId = String(formData.get("reportId") || "").trim();
    const file = reportFile(formData);

    if (!reportId) {
      throw new Error("Report not found.");
    }

    const { data: report, error: reportError } = await adminClient
      .from("student_reports")
      .select("student_id, storage_path")
      .eq("id", reportId)
      .maybeSingle();

    if (reportError || !report) {
      throw new Error("Report not found.");
    }

    const storagePath =
      `${report.student_id}/${crypto.randomUUID()}.pdf`;

    const { error: uploadError } = await adminClient.storage
      .from(REPORT_BUCKET)
      .upload(storagePath, await file.arrayBuffer(), {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { error: updateError } = await adminClient
      .from("student_reports")
      .update({
        storage_path: storagePath,
        file_name: file.name,
        file_type: "application/pdf",
        file_size: file.size,
        updated_at: new Date().toISOString(),
      })
      .eq("id", reportId);

    if (updateError) {
      await adminClient.storage
        .from(REPORT_BUCKET)
        .remove([storagePath]);

      throw new Error(updateError.message);
    }

    await adminClient.storage
      .from(REPORT_BUCKET)
      .remove([report.storage_path]);
  } catch (error) {
    reportRedirect(
      error instanceof Error
        ? error.message
        : "Could not replace report."
    );
  }

  reportRedirect(undefined, "Report replaced successfully.");
}

export async function deleteReport(formData: FormData) {
  const adminClient = await requireReportAdmin();

  try {
    const reportId = String(formData.get("reportId") || "").trim();

    if (!reportId) {
      throw new Error("Report not found.");
    }

    const { data: report, error: reportError } = await adminClient
      .from("student_reports")
      .select("storage_path")
      .eq("id", reportId)
      .maybeSingle();

    if (reportError || !report) {
      throw new Error("Report not found.");
    }

    const { error: deleteError } = await adminClient
      .from("student_reports")
      .delete()
      .eq("id", reportId);

    if (deleteError) {
      throw new Error(deleteError.message);
    }

    await adminClient.storage
      .from(REPORT_BUCKET)
      .remove([report.storage_path]);
  } catch (error) {
    reportRedirect(
      error instanceof Error
        ? error.message
        : "Could not delete report."
    );
  }

  reportRedirect(undefined, "Report deleted successfully.");
}
