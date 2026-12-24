
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "../../../requireAdminPage";
import { createAdminClient } from "@/lib/supabase/admin";
import EditorForm from "./editor-form";
import styles from "../../../page.module.css";

const PAGE_TITLES: Record<string, string> = {
  home: "Home",
  about: "About",
  founder: "Founder",
  contact: "Contact",
  pricing: "Pricing",
  testimonials: "Testimonials",
};

type Props = {
  params: Promise<{
    pageKey: string;
  }>;
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
};

export default async function WebsitePageEditor({
  params,
  searchParams,
}: Props) {
  await requireAdminPage("website");

  const { pageKey } = await params;

  const pageTitle = PAGE_TITLES[pageKey];

  if (!pageTitle) {
    notFound();
  }

  const query = await searchParams;

  const success = Array.isArray(query.success)
    ? query.success[0]
    : query.success;

  const error = Array.isArray(query.error)
    ? query.error[0]
    : query.error;

  const adminClient = createAdminClient();

  const { data, error: databaseError } = await adminClient
    .from("website_editor_pages")
    .select(
      "page_key, page_title, draft_content, published_content, is_published, updated_at, published_at"
    )
    .eq("page_key", pageKey)
    .maybeSingle();

  if (databaseError || !data) {
    return (
      <section className={`${styles.section} ${styles.websiteSection}`}>
        <h2>Could not load this page</h2>
        <p>
          {databaseError?.message ||
            "This page does not exist in the website editor database."}
        </p>

        <Link href="/admin/dashboard/website/editor">
          Back to Website Editor
        </Link>
      </section>
    );
  }

  const draftContent =
    data.draft_content &&
    typeof data.draft_content === "object" &&
    !Array.isArray(data.draft_content)
      ? data.draft_content
      : {};

  const publishedContent =
    data.published_content &&
    typeof data.published_content === "object" &&
    !Array.isArray(data.published_content)
      ? data.published_content
      : {};

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>Visual Website Editor</p>
          <h2>Edit {pageTitle} Page</h2>
          <p>
            Make changes to your page, save them as a draft,
            and publish them when you are ready.
          </p>
        </div>
      </div>

      <p style={{ marginBottom: "20px" }}>
        <Link href="/admin/dashboard/website/editor">
          ← Back to all website pages
        </Link>
      </p>

      {success && (
        <p className={styles.alertSuccess} role="status">
          {success}
        </p>
      )}

      {error && (
        <p className={styles.alertError} role="alert">
          {error}
        </p>
      )}

      <div className={styles.accountForm}>
        <p>
          **Publishing status:**{" "}
          {data.is_published ? "Published" : "Not published"}
        </p>

        {data.updated_at && (
          <p>
            Last updated:{" "}
            {new Date(data.updated_at).toLocaleString("en-IN")}
          </p>
        )}

        {data.published_at && (
          <p>
            Last published:{" "}
            {new Date(data.published_at).toLocaleString("en-IN")}
          </p>
        )}
      </div>

      <EditorForm
        pageKey={pageKey}
        pageTitle={pageTitle}
        initialDraft={draftContent}
        initialPublished={publishedContent}
        isPublished={data.is_published}
      />
    </section>
  );
}
