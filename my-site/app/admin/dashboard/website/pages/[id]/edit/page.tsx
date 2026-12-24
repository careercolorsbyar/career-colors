
import Link from "next/link";
import { Suspense } from "react";
import LoadingScreen from "@/app/components/LoadingScreen";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../../../../requireAdminPage";
import ContentEditor from "./content-editor";
import styles from "../../../../page.module.css";

type Design = {
  fontFamily: string;
  headingSize: number;
  bodySize: number;
  textColor: string;
  backgroundColor: string;
  buttonColor: string;
  buttonTextColor: string;
  sectionPadding: number;
};

type PageContent = {
  heading?: string;
  subheading?: string;
  description?: string;
  buttonText?: string;
  buttonUrl?: string;
  design?: Partial<Design>;
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function EditPageContent({
  params,
  searchParams,
}: PageProps) {
  await requireAdminPage("website");

  const { id } = await params;
  const query = await searchParams;

  const error = Array.isArray(query.error)
    ? query.error[0]
    : query.error;

  const success = Array.isArray(query.success)
    ? query.success[0]
    : query.success;

  const adminClient = createAdminClient();

  const { data: page, error: pageError } = await adminClient
    .from("website_pages")
    .select("id, title, slug, content, seo_title, seo_description")
    .eq("id", id)
    .maybeSingle();

  if (pageError) {
    throw new Error(`Could not load page: ${pageError.message}`);
  }

  if (!page) {
    notFound();
  }

  const content = (page.content || {}) as PageContent;

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>Website management</p>
          <h2>Visual Page Editor</h2>
          <p>Edit your content and see the changes instantly.</p>
        </div>
      </div>

      <p>
        <Link href="/admin/dashboard/website/pages">
          ← Back to Website Pages
        </Link>
      </p>

      <p>
        Editing: <strong>{page.title}</strong> (/{page.slug})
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

      <ContentEditor
        id={page.id}
        title={page.title}
        seoTitle={page.seo_title || ""}
        seoDescription={page.seo_description || ""}
        heading={content.heading || page.title}
        subheading={content.subheading || ""}
        description={content.description || ""}
        buttonText={content.buttonText || ""}
        buttonUrl={content.buttonUrl || ""}
        initialDesign={content.design || {}}
      />

      <div className={styles.accountForm}>
        <h3>Page information</h3>
        <p>Page title: {page.title}</p>
        <p>Page URL: /{page.slug}</p>
        <p>
          Public page:{" "}
          <Link href={`/${page.slug}`} target="_blank">
            Open page ↗
          </Link>
        </p>
      </div>
    </section>
  );
}

export default function EditWebsitePage(props: PageProps) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <EditPageContent {...props} />
    </Suspense>
  );
}
