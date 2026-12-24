
"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../requireAdminPage";
import { redirect } from "next/navigation";

function pageRedirect(error?: string, success?: string): never {
  const params = new URLSearchParams();

  if (error) params.set("pageError", error);
  if (success) params.set("pageSuccess", success);

  redirect(`/admin/dashboard/website/pages?${params.toString()}`);
}

const RESERVED_CMS_SLUGS = new Set([
  "about",
  "founder",
  "pricing",
  "testimonials",
  "contact",
  "admin",
  "student",
  "website-preview",
  "register",
  "checkout",
  "order-confirmation",
  "api",
  "_next",
]);

function validatePage(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const seoTitle =
    formData.has("seoTitle")
      ? String(formData.get("seoTitle") || "").trim() || null
      : undefined;
  const seoDescription =
    formData.has("seoDescription")
      ? String(formData.get("seoDescription") || "").trim() || null
      : undefined;

  const slug = String(formData.get("slug") || "")
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "");

  const displayOrder = Number(formData.get("displayOrder"));
  const isPublished = formData.get("isPublished") === "on";

  if (!title || !slug) {
    throw new Error("Page title and URL are required.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(
      "URL must contain lowercase letters, numbers and hyphens only."
    );
  }

  if (slug.startsWith("-") || slug.endsWith("-")) {
    throw new Error("URL cannot start or end with a hyphen.");
  }

  if (RESERVED_CMS_SLUGS.has(slug)) {
    throw new Error(
      "This URL is reserved for an existing website route. Please choose another URL."
    );
  }

  if (!Number.isInteger(displayOrder) || displayOrder < 0) {
    throw new Error("Please enter a valid display order.");
  }

  return {
    title,
    slug,
    display_order: displayOrder,
    is_published: isPublished,
    ...(seoTitle !== undefined ? { seo_title: seoTitle } : {}),
    ...(seoDescription !== undefined ? { seo_description: seoDescription } : {}),
    updated_at: new Date().toISOString(),
  };
}

export async function createWebsitePage(formData: FormData) {
  await requireAdminPage("website");

  let pageData;

  try {
    pageData = validatePage(formData);
  } catch (error) {
    pageRedirect(
      error instanceof Error ? error.message : "Invalid page details."
    );
  }

  const adminClient = createAdminClient();

  const { data: existingPage, error: checkError } = await adminClient
    .from("website_pages")
    .select("id")
    .eq("slug", pageData.slug)
    .maybeSingle();

  if (checkError) {
    pageRedirect("Could not check page URL: " + checkError.message);
  }

  if (existingPage) {
    pageRedirect("A page with this URL already exists.");
  }

  const { error } = await adminClient
    .from("website_pages")
    .insert(pageData);

  if (error) {
    pageRedirect("Could not create page: " + error.message);
  }

  pageRedirect(undefined, "Website page created successfully.");
}

export async function updateWebsitePage(formData: FormData) {
  await requireAdminPage("website");

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    pageRedirect("Page ID is missing.");
  }

  let pageData;

  try {
    pageData = validatePage(formData);
  } catch (error) {
    pageRedirect(
      error instanceof Error ? error.message : "Invalid page details."
    );
  }

  const adminClient = createAdminClient();

  const { error } = await adminClient
    .from("website_pages")
    .update(pageData)
    .eq("id", id);

  if (error) {
    pageRedirect("Could not update page: " + error.message);
  }

  pageRedirect(undefined, "Website page updated successfully.");
}

export async function deleteWebsitePage(formData: FormData) {
  await requireAdminPage("website");

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    pageRedirect("Page ID is missing.");
  }

  const adminClient = createAdminClient();

  const { error } = await adminClient
    .from("website_pages")
    .delete()
    .eq("id", id);

  if (error) {
    pageRedirect("Could not delete page: " + error.message);
  }

  pageRedirect(undefined, "Website page deleted successfully.");
}
