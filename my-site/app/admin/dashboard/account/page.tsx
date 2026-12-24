
import { Suspense } from "react";
import { requireAdminPage } from "../requireAdminPage";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createSubAdmin,
  updateSubAdminPermissions,
  setSubAdminStatus,
} from "../admin-management-actions";
import { changeAdminPassword } from "../account-actions";
import LoadingScreen from "../../../components/LoadingScreen";
import styles from "../page.module.css";
import accountStyles from "./account.module.css";

const permissionLabels = [
  { key: "overview", label: "Overview" },
  { key: "students", label: "Students" },
  { key: "sessions", label: "Sessions" },
  { key: "reports", label: "Reports" },
  { key: "additional_services", label: "Additional Services" },
  { key: "website", label: "Website" },
  { key: "account", label: "Account" },
] as const;

const fieldStyle = {
  display: "block",
  width: "100%",
  padding: "12px 13px",
  marginTop: "7px",
  marginBottom: "16px",
  border: "2px solid #1d1c18",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#1d1c18",
  fontSize: "14px",
};

const buttonStyle = {
  padding: "11px 18px",
  border: "2px solid #1d1c18",
  borderRadius: "999px",
  background: "#ffd25d",
  color: "#1d1c18",
  cursor: "pointer",
  fontWeight: 900,
  boxShadow: "3px 3px 0 #1d1c18",
};

type AccountSearchParams = {
  error?: string;
  success?: string;
};

async function AccountContent({
  searchParams,
}: {
  searchParams: Promise<AccountSearchParams>;
}) {
  const { user, isMainAdmin } = await requireAdminPage();
  const messages = await searchParams;

  let subAdmins: {
    user_id: string;
    full_name: string | null;
    role: string;
    permissions: Record<string, boolean>;
    is_active: boolean;
    created_at: string;
  }[] = [];

  if (isMainAdmin) {
    const adminClient = createAdminClient();

    const { data, error } = await adminClient
      .from("admins")
      .select(
        "user_id, full_name, role, permissions, is_active, created_at"
      )
      .eq("role", "sub_admin")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(
        `Could not load Sub Admin accounts: ${error.message}`
      );
    }

    subAdmins = (data ?? []).map((admin) => ({
      ...admin,
      permissions:
        (admin.permissions as Record<string, boolean>) ?? {},
    }));
  }

  return (
    <section className={styles.section}>
      <div className={styles.accountPanel}>
        <div>
          <p className={styles.kicker}>Account / profile</p>
          <h2>Admin account</h2>
        </div>

        <div>
          <span>Email address</span>
          <strong>{user.email}</strong>
        </div>

        <div>
          <span>Account role</span>
          <strong>
            {isMainAdmin ? "Main Admin" : "Sub Admin"}
          </strong>
        </div>

        <div>
          <span>Administration privileges</span>
          <strong>
            {isMainAdmin ? "Full access" : "Restricted access"}
          </strong>
          <p>
            {isMainAdmin
              ? "You can manage Sub Admin accounts and their permissions."
              : "You can manage your own account but cannot manage other administrator accounts."}
          </p>
        </div>
      </div>

      {messages.success && (
        <p
          role="status"
          style={{
            marginTop: "18px",
            padding: "12px",
            borderRadius: "8px",
            background: "#e8f5ec",
            color: "#176534",
          }}
        >
          {messages.success}
        </p>
      )}

      {messages.error && (
        <p
          role="alert"
          style={{
            marginTop: "18px",
            padding: "12px",
            borderRadius: "8px",
            background: "#fcecec",
            color: "#a12d2d",
          }}
        >
          {messages.error}
        </p>
      )}

      {/* CHANGE PASSWORD - AVAILABLE TO ALL ACTIVE ADMINS */}
      <div className={`${accountStyles.featurePanel} ${accountStyles.passwordPanel}`}>
        <h2>Change Password</h2>
        <p>
          Update your own administrator account password.
        </p>

        <form action={changeAdminPassword}>
          <label>
            Current password
            <input
              type="password"
              name="currentPassword"
              required
              autoComplete="current-password"
              style={fieldStyle}
            />
          </label>

          <label>
            New password
            <input
              type="password"
              name="newPassword"
              required
              minLength={8}
              autoComplete="new-password"
              style={fieldStyle}
            />
          </label>

          <label>
            Confirm new password
            <input
              type="password"
              name="confirmPassword"
              required
              minLength={8}
              autoComplete="new-password"
              style={fieldStyle}
            />
          </label>

          <button type="submit" style={buttonStyle}>
            Update Password
          </button>
        </form>
      </div>

      {/* SUB ADMIN MANAGEMENT - MAIN ADMIN ONLY */}
      {isMainAdmin && (
        <>
          <div className={`${accountStyles.featurePanel} ${accountStyles.createPanel}`}>
            <h2>Create Sub Admin</h2>
            <p>
              Create an administrator account and choose which
              sections it can access.
            </p>

            <form action={createSubAdmin}>
              <label>
                Full name
                <input
                  type="text"
                  name="fullName"
                  required
                  maxLength={100}
                  style={fieldStyle}
                />
              </label>

              <label>
                Email address
                <input
                  type="email"
                  name="email"
                  required
                  style={fieldStyle}
                />
              </label>

              <label>
                Temporary password
                <input
                  type="password"
                  name="password"
                  required
                  minLength={8}
                  style={fieldStyle}
                />
              </label>

              <h3>Assign permissions</h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(150px, 1fr))",
                  gap: "12px",
                  margin: "18px 0",
                }}
              >
                {permissionLabels.map((permission) => (
                  <label
                    key={permission.key}
                    style={{ display: "flex", gap: "9px" }}
                  >
                    <input
                      type="checkbox"
                      name={permission.key}
                    />
                    {permission.label}
                  </label>
                ))}
              </div>

              <button type="submit" style={buttonStyle}>
                Create Sub Admin
              </button>
            </form>
          </div>

          <div className={`${accountStyles.featurePanel} ${accountStyles.managePanel}`}>
            <h2>Manage Sub Admins</h2>
            <p>
              Update permissions or change the account status of
              existing Sub Admins.
            </p>

            {subAdmins.length === 0 ? (
              <p>No Sub Admin accounts have been created yet.</p>
            ) : (
              subAdmins.map((admin) => (
                <div
                  key={admin.user_id}
                  className={accountStyles.subAdminCard}
                >
                  <h3>
                    {admin.full_name || "Unnamed Sub Admin"}
                  </h3>

                  <p>Account ID: {admin.user_id}</p>

                  <p>
                    Status:{" "}
                    <strong>
                      {admin.is_active ? "Active" : "Inactive"}
                    </strong>
                  </p>

                  <form action={updateSubAdminPermissions}>
                    <input
                      type="hidden"
                      name="userId"
                      value={admin.user_id}
                    />

                    <h4>Permissions</h4>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(150px, 1fr))",
                        gap: "12px",
                        margin: "15px 0",
                      }}
                    >
                      {permissionLabels.map((permission) => (
                        <label
                          key={permission.key}
                          style={{
                            display: "flex",
                            gap: "9px",
                          }}
                        >
                          <input
                            type="checkbox"
                            name={permission.key}
                            defaultChecked={
                              admin.permissions[permission.key] === true
                            }
                          />
                          {permission.label}
                        </label>
                      ))}
                    </div>

                    <button type="submit" style={buttonStyle}>
                      Save Permissions
                    </button>
                  </form>

                  <form
                    action={setSubAdminStatus}
                    style={{ marginTop: "18px" }}
                  >
                    <input
                      type="hidden"
                      name="userId"
                      value={admin.user_id}
                    />

                    <input
                      type="hidden"
                      name="isActive"
                      value={
                        admin.is_active ? "false" : "true"
                      }
                    />

                    <button
                      type="submit"
                      style={{
                        ...buttonStyle,
                        background: admin.is_active
                          ? "#a12d2d"
                          : "#287747",
                      }}
                    >
                      {admin.is_active
                        ? "Deactivate Account"
                        : "Reactivate Account"}
                    </button>
                  </form>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<AccountSearchParams>;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <AccountContent searchParams={searchParams} />
    </Suspense>
  );
}
