
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAdmin } from "../login/actions";
import type { AdminPermissions } from "./requireAdminPage";
import styles from "./page.module.css";

const navigation: {
  label: string;
  href: string;
  number: string;
  permission: keyof AdminPermissions;
}[] = [
  {
    label: "Overview",
    href: "/admin/dashboard",
    number: "01",
    permission: "overview",
  },
  {
    label: "Students",
    href: "/admin/dashboard/students",
    number: "02",
    permission: "students",
  },
  {
    label: "Sessions",
    href: "/admin/dashboard/sessions",
    number: "03",
    permission: "sessions",
  },
  {
    label: "Additional Services",
    href: "/admin/dashboard/additional-services",
    number: "04",
    permission: "additional_services",
  },
  {
    label: "Reports",
    href: "/admin/dashboard/reports",
    number: "05",
    permission: "reports",
  },
  {
    label: "Website",
    href: "/admin/dashboard/website",
    number: "06",
    permission: "website",
  },
  {
    label: "Account",
    href: "/admin/dashboard/account",
    number: "07",
    permission: "account",
  },
];

const websiteSubNavigation = [
  {
    label: "Pricing & Packages",
    href: "/admin/dashboard/website?section=pricing",
  },
  {
    label: "Existing Pages",
    href: "/admin/dashboard/website/editor",
  },
  {
    label: "Create New Page",
    href: "/admin/dashboard/website/pages",
  },
];

function normalizePermissions(
  permissions: Partial<AdminPermissions>
): AdminPermissions {
  return {
    overview: permissions.overview === true,
    students: permissions.students === true,
    sessions: permissions.sessions === true,
    reports: permissions.reports === true,
    additional_services: permissions.additional_services === true,
    website: permissions.website === true,
    account: permissions.account === true,
  };
}

export default function AdminDashboardShell({
  email,
  permissions,
  isMainAdmin,
  children,
}: {
  email?: string;
  permissions: AdminPermissions;
  isMainAdmin: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const normalizedPermissions = normalizePermissions(permissions);

  const visibleNavigation = navigation.filter(
    (item) =>
      isMainAdmin ||
      item.permission === "account" ||
      normalizedPermissions[item.permission] === true
  );

  const websiteVisible =
    isMainAdmin || normalizedPermissions.website === true;

  const websiteActive = pathname.startsWith(
    "/admin/dashboard/website"
  );

  return (
    <main className={styles.dashboard}>
      <input
        className={styles.mobileToggle}
        type="checkbox"
        id="admin-menu"
        aria-hidden="true"
      />

      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <img
            src="/images/career color logo.png"
            alt="CareerColours"
          />
          <span>Admin portal</span>
        </div>

        <nav
          className={styles.sidebarNav}
          aria-label="Admin dashboard"
        >
          {visibleNavigation.map(({ label, href, number }) => {
            const active =
              href === "/admin/dashboard"
                ? pathname === href
                : pathname.startsWith(href);

            if (label === "Website") {
              return (
                <div key={href}>
                  <Link
                    className={websiteActive ? styles.activeNav : ""}
                    href={href}
                    aria-current={
                      websiteActive ? "page" : undefined
                    }
                  >
                    <i>{number}</i>
                    {label}
                    <span
                      style={{
                        marginLeft: "auto",
                        fontSize: "12px",
                      }}
                    >
                      {websiteActive ? "▾" : "▸"}
                    </span>
                  </Link>

                  {websiteVisible && websiteActive && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        padding: "8px 0 8px 28px",
                      }}
                    >
                      {websiteSubNavigation.map((subItem) => {
                        const subActive =
                          subItem.href.includes("?")
                            ? pathname === "/admin/dashboard/website"
                            : pathname.startsWith(
                                subItem.href
                              );

                        return (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            aria-current={
                              subActive ? "page" : undefined
                            }
                            style={{
                              padding: "10px 12px",
                              borderRadius: "8px",
                              fontSize: "13px",
                              fontWeight: subActive ? 700 : 500,
                              textDecoration: "none",
                              background: subActive
                                ? "rgba(255,255,255,0.12)"
                                : "transparent",
                            }}
                          >
                            {subItem.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                className={active ? styles.activeNav : ""}
                href={href}
                key={href}
              >
                <i>{number}</i>
                {label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarNote}>
          Career guidance &amp; holistic development
        </div>

        <form
          action={logoutAdmin}
          style={{
            padding: "18px 24px 24px",
            marginTop: "auto",
          }}
        >
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "13px 18px",
              background: "#1d1c18",
              color: "#ffffff",
              border: "2px solid #1d1c18",
              borderRadius: "30px",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: "15px",
            }}
          >
            Log Out
          </button>
        </form>
      </aside>

      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <label className={styles.menuButton} htmlFor="admin-menu">
            <b>☰</b> Menu
          </label>

          <div className={styles.headerTitle}>
            <p>CareerColours</p>
            <h1>Administration</h1>
          </div>

          <div className={styles.adminIdentity}>
            <div className={styles.adminAvatar}>A</div>

            <div>
              <span>
                {isMainAdmin ? "Main Admin" : "Sub Admin"}
              </span>
              <strong>{email || "Administrator"}</strong>
            </div>
          </div>
        </header>

        <div className={styles.content}>{children}</div>
      </div>
    </main>
  );
}
