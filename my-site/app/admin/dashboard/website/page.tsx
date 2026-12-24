
import Link from "next/link";
import { requireAdminPage } from "../requireAdminPage";
import { createAdminClient } from "@/lib/supabase/admin";
import { Suspense } from "react";
import LoadingScreen from "@/app/components/LoadingScreen";
import {
  createPackage,
  updatePackage,
  deletePackage,
} from "./package-actions";
import styles from "../page.module.css";

type Package = {
  id: string;
  name: string;
  description: string;
  original_price: number;
  discount_percentage: number;
  final_price: number;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
  display_order: number;
};

type WebsiteSection = "pricing" | "pages" | "create";

async function WebsiteContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("website");

  const params = await searchParams;

  const error = Array.isArray(params.packageError)
    ? params.packageError[0]
    : params.packageError;

  const success = Array.isArray(params.packageSuccess)
    ? params.packageSuccess[0]
    : params.packageSuccess;

  const sectionParam = Array.isArray(params.section)
    ? params.section[0]
    : params.section;

  const activeSection: WebsiteSection =
    sectionParam === "pages" || sectionParam === "create"
      ? sectionParam
      : "pricing";

  let packages: Package[] = [];
  let packagesError: { message: string } | null = null;

  if (activeSection === "pricing") {
    const adminClient = createAdminClient();

    const { data, error } = await adminClient
      .from("packages")
      .select("*")
      .order("display_order", { ascending: true });

    packages = (data || []) as Package[];
    packagesError = error;
  }

  const tabClass = (section: WebsiteSection) =>
    activeSection === section
      ? styles.primaryButton
      : styles.secondaryButton;

  return (
    <section className={`${styles.section} ${styles.websiteSection}`}>
      {/* Website Management Header and Navigation */}
      <div className={`${styles.accountForm} ${styles.websiteHeaderCard}`}>
        <p className={styles.kicker}>Website Management</p>

        <h2>Manage Your Website</h2>

        <p>
          Manage your pricing packages, edit existing website pages,
          or create additional pages from one place.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "22px",
          }}
        >
          <Link
            href="?section=pricing"
            className={tabClass("pricing")}
            aria-current={
              activeSection === "pricing" ? "page" : undefined
            }
            style={{
              display: "inline-flex",
              textDecoration: "none",
            }}
          >
            Pricing & Packages
          </Link>

          <Link
            href="?section=pages"
            className={tabClass("pages")}
            aria-current={
              activeSection === "pages" ? "page" : undefined
            }
            style={{
              display: "inline-flex",
              textDecoration: "none",
            }}
          >
            Existing Pages
          </Link>

          <Link
            href="?section=create"
            className={tabClass("create")}
            aria-current={
              activeSection === "create" ? "page" : undefined
            }
            style={{
              display: "inline-flex",
              textDecoration: "none",
            }}
          >
            Create New Page
          </Link>
        </div>
      </div>

      {/* SECTION 1: PRICING AND PACKAGES */}
      {activeSection === "pricing" && (
        <>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.kicker}>Pricing management</p>

              <h2>Package Management</h2>

              <p>
                Manage the packages, prices and features displayed on
                your public pricing and registration pages.
              </p>
            </div>
          </div>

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

          {packagesError && (
            <p className={styles.alertError}>
              Could not load packages: {packagesError.message}
            </p>
          )}

          {/* Add Package */}
          <div className={`${styles.accountForm} ${styles.websiteMintCard}`}>
            <h3>Add a new package</h3>

            <p>
              Create a package that can be displayed on your public
              pricing page.
            </p>

            <form action={createPackage}>
              <label>
                Package ID
                <input
                  name="id"
                  placeholder="Example: career-advanced"
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  title="Use lowercase letters, numbers and hyphens only."
                  required
                />
              </label>

              <label>
                Package name
                <input
                  name="name"
                  placeholder="Package name"
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  placeholder="Describe this package"
                  rows={3}
                  required
                />
              </label>

              <label>
                Original price (₹)
                <input
                  name="originalPrice"
                  type="number"
                  min="0"
                  step="1"
                  required
                />
              </label>

              <label>
                Discount percentage
                <input
                  name="discountPercentage"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  defaultValue="0"
                  required
                />
              </label>

              <label>
                Final price (₹)
                <input
                  name="finalPrice"
                  type="number"
                  min="0"
                  step="1"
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
                Package features (one feature per line)
                <textarea
                  name="features"
                  rows={5}
                  placeholder={
                    "Career counselling session\nPersonalised guidance\nAssessment report"
                  }
                  required
                />
              </label>

              <label>
                <input type="checkbox" name="isPopular" />
                Mark as most popular
              </label>

              <label>
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked
                />
                Publish package
              </label>

              <button
                type="submit"
                className={styles.primaryButton}
              >
                Add Package
              </button>
            </form>
          </div>

          {/* Existing Packages */}
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.kicker}>Existing packages</p>
              <h2>Edit your packages</h2>
            </div>
          </div>

          {packages.length === 0 && !packagesError && (
            <p>No packages found.</p>
          )}

          {packages.map((plan) => (
            <div className={`${styles.accountForm} ${styles.websitePackageCard}`} key={plan.id}>
              <div>
                <h3>{plan.name}</h3>

                <p>
                  ID: {plan.id} | Current price: ₹
                  {plan.final_price.toLocaleString("en-IN")}
                </p>
              </div>

              <form action={updatePackage}>
                <input
                  type="hidden"
                  name="id"
                  value={plan.id}
                />

                <label>
                  Package name
                  <input
                    name="name"
                    defaultValue={plan.name}
                    required
                  />
                </label>

                <label>
                  Description
                  <textarea
                    name="description"
                    defaultValue={plan.description}
                    rows={3}
                    required
                  />
                </label>

                <label>
                  Original price (₹)
                  <input
                    name="originalPrice"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={plan.original_price}
                    required
                  />
                </label>

                <label>
                  Discount percentage
                  <input
                    name="discountPercentage"
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    defaultValue={plan.discount_percentage}
                    required
                  />
                </label>

                <label>
                  Final price (₹)
                  <input
                    name="finalPrice"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={plan.final_price}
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
                    defaultValue={plan.display_order}
                    required
                  />
                </label>

                <label>
                  Features (one feature per line)
                  <textarea
                    name="features"
                    rows={5}
                    defaultValue={
                      Array.isArray(plan.features)
                        ? plan.features.join("\n")
                        : ""
                    }
                    required
                  />
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="isPopular"
                    defaultChecked={plan.is_popular}
                  />
                  Mark as most popular
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={plan.is_active}
                  />
                  Published
                </label>

                <button
                  type="submit"
                  className={styles.primaryButton}
                >
                  Save Changes
                </button>
              </form>

              <form action={deletePackage}>
                <input
                  type="hidden"
                  name="id"
                  value={plan.id}
                />

                <button
                  type="submit"
                  className={styles.dangerButton}
                >
                  Delete Package
                </button>
              </form>
            </div>
          ))}
        </>
      )}

      {/* SECTION 2: EXISTING WEBSITE PAGES */}
      {activeSection === "pages" && (
        <>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.kicker}>Existing website pages</p>

              <h2>Edit Existing Pages</h2>

              <p>
                Update the content of your existing website pages
                without changing their overall design.
              </p>
            </div>
          </div>

          <div className={`${styles.accountForm} ${styles.websitePinkCard}`}>
            <h3>Visual Website Editor</h3>

            <p>
              Edit Home, About, Founder, Contact, Pricing and
              Testimonials. Save drafts and publish your changes.
            </p>

            <Link
              href="/admin/dashboard/website/editor"
              className={styles.primaryButton}
              style={{
                display: "inline-flex",
                textDecoration: "none",
                marginTop: "16px",
              }}
            >
              Open Existing Pages Editor →
            </Link>
          </div>
        </>
      )}

      {/* SECTION 3: CREATE NEW WEBSITE PAGE */}
      {activeSection === "create" && (
        <>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.kicker}>Custom website pages</p>

              <h2>Create a New Page</h2>

              <p>
                Add additional pages to your Career Colors website
                without modifying your six existing pages.
              </p>
            </div>
          </div>

          <div className={`${styles.accountForm} ${styles.websiteBlueCard}`}>
            <h3>Custom Page Management</h3>

            <p>
              Open the custom page manager to create and manage
              additional website pages.
            </p>

            <Link
              href="/admin/dashboard/website/pages"
              className={styles.primaryButton}
              style={{
                display: "inline-flex",
                textDecoration: "none",
                marginTop: "16px",
              }}
            >
              Open Custom Page Manager →
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

export default function WebsitePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <WebsiteContent searchParams={searchParams} />
    </Suspense>
  );
}
