
import Link from "next/link";
import { Suspense } from "react";
import LoadingScreen from "@/app/components/LoadingScreen";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../../requireAdminPage";
import {
  createWebsitePage,
  updateWebsitePage,
  deleteWebsitePage,
} from "../page-actions";
import styles from "../../page.module.css";

type WebsitePage = {
  id: string;
  title: string;
  slug: string;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  display_order: number;
};

async function WebsitePagesContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("website");

  const params = await searchParams;

  const error = Array.isArray(params.pageError)
    ? params.pageError[0]
    : params.pageError;

  const success = Array.isArray(params.pageSuccess)
    ? params.pageSuccess[0]
    : params.pageSuccess;

  const adminClient = createAdminClient();

  const { data, error: pagesError } = await adminClient
    .from("website_pages")
    .select("*")
    .order("display_order", { ascending: true });

  const pages = (data || []) as WebsitePage[];

  return (
    <section className={`${styles.section} ${styles.websiteSection}`}>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>Website management</p>
          <h2>Website Pages</h2>
          <p>
            Create new pages and edit the content and design of existing pages.
          </p>
        </div>
      </div>

      <p>
        <Link href="/admin/dashboard/website">
          ← Back to Package Management
        </Link>
      </p>

      {error && (
        <p className={styles.alertError} role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className={styles.alertSuccess} role="status">
          {success}
        </p>
      )}

      {pagesError && (
        <p className={styles.alertError}>
          Could not load pages: {pagesError.message}
        </p>
      )}

      {/* CREATE NEW PAGE */}

      <div className={`${styles.accountForm} ${styles.websiteMintCard}`}>
        <h3>Create a New Website Page</h3>

        <form action={createWebsitePage}>
          <label>
            Page title
            <input
              name="title"
              placeholder="Example: About Us"
              required
            />
          </label>

          <label>
            Page URL
            <input
              name="slug"
              placeholder="Example: about-us"
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              title="Use lowercase letters, numbers and hyphens only; do not start or end with a hyphen."
              required
            />
          </label>

          <label>
            Display order
            <input
              name="displayOrder"
              type="number"
              min="0"
              step="1"
              defaultValue="1"
              required
            />
          </label>

          <label>
            <input type="checkbox" name="isPublished" />
            Publish page
          </label>

          <button type="submit" className={styles.primaryButton}>
            Create Page
          </button>
        </form>
      </div>

      {/* EXISTING PAGES */}

      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>Existing pages</p>
          <h2>Edit Existing Pages</h2>
          <p>
            Select a page to update its content, appearance or page settings.
          </p>
        </div>
      </div>

      {pages.length === 0 && (
        <p>No website pages created yet.</p>
      )}

      {pages.map((page) => (
        <div className={`${styles.accountForm} ${styles.websitePackageCard}`} key={page.id}>
          <h3>{page.title}</h3>

          <p>
            <strong>Page URL:</strong> /{page.slug}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {page.is_published ? "Published" : "Unpublished"}
          </p>

          {/* CONTENT AND DESIGN EDITOR */}

          <div style={{ margin: "18px 0" }}>
            <Link
              href={`/admin/dashboard/website/pages/${page.id}/edit`}
              className={styles.primaryButton}
            >
              Edit Content &amp; Design →
            </Link>
          </div>

          {/* PAGE SETTINGS */}

          <details className={styles.editDetails}>
            <summary>Edit Page Settings</summary>

            <form action={updateWebsitePage}>
              <input
                type="hidden"
                name="id"
                value={page.id}
              />

              <label>
                Page title
                <input
                  name="title"
                  defaultValue={page.title}
                  required
                />
              </label>

              <label>
                Page URL
                <input
                  name="slug"
                  defaultValue={page.slug}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  title="Use lowercase letters, numbers and hyphens only; do not start or end with a hyphen."
                  required
                />
              </label>

              <label>
                Display order
                <input
                  name="displayOrder"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={page.display_order}
                  required
                />
              </label>

              <label>
                <input
                  type="checkbox"
                  name="isPublished"
                  defaultChecked={page.is_published}
                />
                Published
              </label>

              <button
                type="submit"
                className={styles.primaryButton}
              >
                Save Page Settings
              </button>
            </form>
          </details>

          {/* DELETE PAGE */}

          <form action={deleteWebsitePage}>
            <input
              type="hidden"
              name="id"
              value={page.id}
            />

            <button
              type="submit"
              className={styles.dangerButton}
              style={{ marginTop: "18px" }}
            >
              Delete Page
            </button>
          </form>
        </div>
      ))}
    </section>
  );
}

export default function WebsitePagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <WebsitePagesContent searchParams={searchParams} />
    </Suspense>
  );
}
