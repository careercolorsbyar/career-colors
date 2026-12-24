
"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../requireAdminPage";
import { redirect } from "next/navigation";

const PAGE_KEYS = [
  "home",
  "about",
  "founder",
  "contact",
  "pricing",
  "testimonials",
] as const;

type PageKey = (typeof PAGE_KEYS)[number];

function parseContent(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("Content is required.");
  }

  if (value.length > 200_000) {
    throw new Error("Content is too large.");
  }

  let content: unknown;

  try {
    content = JSON.parse(value);
  } catch {
    throw new Error("Invalid JSON content.");
  }

  if (
    !content ||
    typeof content !== "object" ||
    Array.isArray(content)
  ) {
    throw new Error("Content must be a JSON object.");
  }

  return content;
}

function getPageKey(formData: FormData): PageKey {
  const key = String(formData.get("pageKey") || "");

  if (!PAGE_KEYS.includes(key as PageKey)) {
    throw new Error("Invalid website page.");
  }

  return key as PageKey;
}

function editorRedirect(
  pageKey: string,
  message: string,
  type: "success" | "error"
): never {
  const params = new URLSearchParams({
    [type]: message,
  });

  redirect(
    `/admin/dashboard/website/editor/${pageKey}?${params.toString()}`
  );
}

export async function savePageDraft(formData: FormData) {
  await requireAdminPage("website");

  let pageKey: PageKey;

  try {
    pageKey = getPageKey(formData);
  } catch (error) {
    editorRedirect(
      "home",
      error instanceof Error ? error.message : "Invalid page.",
      "error"
    );
  }

  let content: unknown;

  try {
    content = parseContent(formData.get("content"));
  } catch (error) {
    editorRedirect(
      pageKey!,
      error instanceof Error ? error.message : "Invalid content.",
      "error"
    );
  }

  const adminClient = createAdminClient();

  const { error } = await adminClient
    .from("website_editor_pages")
    .update({
      draft_content: content,
      updated_at: new Date().toISOString(),
    })
    .eq("page_key", pageKey!);

  if (error) {
    editorRedirect(pageKey!, error.message, "error");
  }

  editorRedirect(pageKey!, "Draft saved successfully.", "success");
}

export async function publishPageDraft(formData: FormData) {
  await requireAdminPage("website");

  let pageKey: PageKey;

  try {
    pageKey = getPageKey(formData);
  } catch (error) {
    editorRedirect(
      "home",
      error instanceof Error ? error.message : "Invalid page.",
      "error"
    );
  }

  const adminClient = createAdminClient();

  const { data, error: readError } = await adminClient
    .from("website_editor_pages")
    .select("draft_content")
    .eq("page_key", pageKey!)
    .maybeSingle();

  if (readError || !data) {
    editorRedirect(
      pageKey!,
      "Could not find the page draft.",
      "error"
    );
  }

  const content = data.draft_content;

  if (
    !content ||
    typeof content !== "object" ||
    Array.isArray(content)
  ) {
    editorRedirect(
      pageKey!,
      "The page draft is invalid.",
      "error"
    );
  }

  const { error } = await adminClient
    .from("website_editor_pages")
    .update({
      published_content: content,
      is_published: true,
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("page_key", pageKey!);

  if (error) {
    editorRedirect(pageKey!, error.message, "error");
  }

  editorRedirect(pageKey!, "Page published successfully.", "success");
}
