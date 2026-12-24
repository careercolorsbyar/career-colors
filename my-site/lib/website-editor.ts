
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

type WebsiteContent = Record<string, unknown>;

export async function getPublishedPageContent<T extends WebsiteContent>(
  pageKey: string,
  fallback: T
): Promise<T> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("website_editor_pages")
    .select("published_content, is_published")
    .eq("page_key", pageKey)
    .maybeSingle();

  if (error || !data || !data.is_published) {
    return fallback;
  }

  const content = data.published_content;

  if (
    !content ||
    typeof content !== "object" ||
    Array.isArray(content)
  ) {
    return fallback;
  }

  return content as T;
}

export async function getPublishedWebsiteSettings<
  T extends WebsiteContent
>(fallback: T): Promise<T> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("website_editor_settings")
    .select("published_settings")
    .eq("settings_key", "global")
    .maybeSingle();

  if (error || !data) {
    return fallback;
  }

  const settings = data.published_settings;

  if (
    !settings ||
    typeof settings !== "object" ||
    Array.isArray(settings) ||
    Object.keys(settings).length === 0
  ) {
    return fallback;
  }

  return settings as T;
}
