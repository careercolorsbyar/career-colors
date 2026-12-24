
import Link from "next/link";
import { requireAdminPage } from "../../requireAdminPage";
import styles from "../../page.module.css";

const pages = [
  {
    key: "home",
    title: "Home",
    description: "Edit your homepage, hero section and thinking challenge.",
  },
  {
    key: "about",
    title: "About",
    description: "Edit your philosophy, approach and About page content.",
  },
  {
    key: "founder",
    title: "Founder",
    description: "Edit founder profile, biography and achievements.",
  },
  {
    key: "contact",
    title: "Contact",
    description: "Edit contact information, form labels and page content.",
  },
  {
    key: "pricing",
    title: "Pricing",
    description: "Edit pricing page content, FAQs and package presentation.",
  },
  {
    key: "testimonials",
    title: "Testimonials",
    description: "Manage testimonials, reviews and page content.",
  },
];

export default async function WebsiteEditorIndex() {
  await requireAdminPage("website");

  return (
    <section className={`${styles.section} ${styles.websiteSection}`}>
      <div className={`${styles.accountForm} ${styles.websiteHeaderCard}`}>
        <p className={styles.kicker}>Website content</p>

        <h2>Visual Website Editor</h2>

        <p>
          Select the website page you want to edit. You can update
          content, preview changes, save drafts and publish updates.
        </p>
      </div>

      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>Manage your website</p>
          <h2>Select a page to edit</h2>
          <p>
            Choose one of the six pages below to open its visual editor.
          </p>
        </div>
      </div>

      <div className={styles.websitePageGrid}>
        {pages.map((page, index) => (
          <div className={`${styles.accountForm} ${styles.websitePageCard}`} key={page.key} data-card-index={index}>
            <p className={styles.kicker}>Website page</p>

            <h3>{page.title}</h3>

            <p>{page.description}</p>

            <Link
              href={`/admin/dashboard/website/editor/${page.key}`}
              className={styles.primaryButton}
              style={{
                display: "inline-flex",
                textDecoration: "none",
                marginTop: "16px",
              }}
            >
              Open editor →
            </Link>
          </div>
        ))}
      </div>

      <p>
        <Link href="/admin/dashboard/website">
          ← Back to Website Management
        </Link>
      </p>
    </section>
  );
}
