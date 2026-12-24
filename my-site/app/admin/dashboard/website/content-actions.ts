
"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../requireAdminPage";
import { redirect } from "next/navigation";

export async function updatePageContent(formData: FormData) {
  await requireAdminPage("website");

  const id = String(formData.get("id") || "").trim();
  const heading = String(formData.get("heading") || "").trim();
  const subheading = String(formData.get("subheading") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const buttonText = String(formData.get("buttonText") || "").trim();
  const buttonUrl = String(formData.get("buttonUrl") || "").trim();
  const seoTitle =
    formData.has("seoTitle")
      ? String(formData.get("seoTitle") || "").trim() || null
      : undefined;
  const seoDescription =
    formData.has("seoDescription")
      ? String(formData.get("seoDescription") || "").trim() || null
      : undefined;

  const fontFamily = String(formData.get("fontFamily") || "Arial");
  const headingSize = Number(formData.get("headingSize") || 42);
  const bodySize = Number(formData.get("bodySize") || 17);
  const textColor = String(formData.get("textColor") || "#1d1c18");
  const backgroundColor = String(formData.get("backgroundColor") || "#f5f3ec");
  const buttonColor = String(formData.get("buttonColor") || "#16775a");
  const buttonTextColor = String(formData.get("buttonTextColor") || "#ffffff");
  const sectionPadding = Number(formData.get("sectionPadding") || 80);

  const allowedFonts = [
    "Arial",
    "Arial Black",
    "Georgia",
    "Verdana",
    "Tahoma",
    "Trebuchet MS",
    "Times New Roman",
  ];

  const validColor = (value: string) =>
    /^#[0-9a-fA-F]{6}$/.test(value);

  if (!id || !heading) {
    redirect(
      `/admin/dashboard/website/pages?contentError=${encodeURIComponent(
        "Page ID and heading are required."
      )}`
    );
  }

  if (
    buttonUrl &&
    !buttonUrl.startsWith("/") &&
    !/^https?:\/\//i.test(buttonUrl)
  ) {
    redirect(
      `/admin/dashboard/website/pages/${id}/edit?error=${encodeURIComponent(
        "Button URL must start with / or https://."
      )}`
    );
  }

  if (
    !allowedFonts.includes(fontFamily) ||
    !Number.isInteger(headingSize) ||
    headingSize < 20 ||
    headingSize > 72 ||
    !Number.isInteger(bodySize) ||
    bodySize < 12 ||
    bodySize > 30 ||
    !Number.isInteger(sectionPadding) ||
    sectionPadding < 20 ||
    sectionPadding > 160 ||
    !validColor(textColor) ||
    !validColor(backgroundColor) ||
    !validColor(buttonColor) ||
    !validColor(buttonTextColor)
  ) {
    redirect(
      `/admin/dashboard/website/pages/${id}/edit?error=${encodeURIComponent(
        "One or more design settings are invalid."
      )}`
    );
  }

  const content = {
    heading,
    subheading,
    description,
    buttonText,
    buttonUrl,
    design: {
      fontFamily,
      headingSize,
      bodySize,
      textColor,
      backgroundColor,
      buttonColor,
      buttonTextColor,
      sectionPadding,
    },
  };

  const adminClient = createAdminClient();

  const { error } = await adminClient
    .from("website_pages")
    .update({
      content,
      ...(seoTitle !== undefined ? { seo_title: seoTitle } : {}),
      ...(seoDescription !== undefined
        ? { seo_description: seoDescription }
        : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    redirect(
      `/admin/dashboard/website/pages/${id}/edit?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  redirect(
    `/admin/dashboard/website/pages/${id}/edit?success=Content+and+design+saved`
  );
}
