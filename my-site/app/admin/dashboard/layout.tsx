
import { Suspense } from "react";
import AdminDashboardShell from "./AdminDashboardShell";
import {
  requireAdminPage,
  type AdminPermissions,
} from "./requireAdminPage";
import LoadingScreen from "../../components/LoadingScreen";

function normalizePermissions(
  permissions?: Partial<AdminPermissions>
): AdminPermissions {
  return {
    overview: permissions?.overview === true,
    students: permissions?.students === true,
    sessions: permissions?.sessions === true,
    reports: permissions?.reports === true,
    additional_services: permissions?.additional_services === true,
    website: permissions?.website === true,
    account: permissions?.account === true,
  };
}

async function AdminDashboardContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, permissions, isMainAdmin } =
    await requireAdminPage();
  const normalizedPermissions = normalizePermissions(permissions);

  return (
    <AdminDashboardShell
      email={user.email}
      permissions={normalizedPermissions}
      isMainAdmin={isMainAdmin}
    >
      {children}
    </AdminDashboardShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <AdminDashboardContent>
        {children}
      </AdminDashboardContent>
    </Suspense>
  );
}
