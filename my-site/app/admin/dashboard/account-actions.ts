
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdminPage } from "./requireAdminPage";

function accountRedirect(
  message: string,
  type: "error" | "success"
): never {
  redirect(
    `/admin/dashboard/account?${type}=${encodeURIComponent(message)}`
  );
}

export async function changeAdminPassword(formData: FormData) {
  // Verify that the user is an authenticated, active admin.
  const { user } = await requireAdminPage();

  const currentPassword = String(
    formData.get("currentPassword") ?? ""
  );

  const newPassword = String(
    formData.get("newPassword") ?? ""
  );

  const confirmPassword = String(
    formData.get("confirmPassword") ?? ""
  );

  if (!currentPassword || !newPassword || !confirmPassword) {
    accountRedirect("Please complete all password fields.", "error");
  }

  if (newPassword.length < 8) {
    accountRedirect(
      "Your new password must contain at least 8 characters.",
      "error"
    );
  }

  if (newPassword !== confirmPassword) {
    accountRedirect(
      "The new passwords do not match.",
      "error"
    );
  }

  if (currentPassword === newPassword) {
    accountRedirect(
      "Your new password must be different from your current password.",
      "error"
    );
  }

  if (!user.email) {
    accountRedirect(
      "Your account email could not be verified.",
      "error"
    );
  }

  const supabase = await createClient();

  // Verify the current password before allowing the change.
  const { error: verificationError } =
    await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

  if (verificationError) {
    accountRedirect("Your current password is incorrect.", "error");
  }

  // Update the password of the currently authenticated user only.
  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    accountRedirect(
      "Could not update your password. Please try again.",
      "error"
    );
  }

  accountRedirect(
    "Your password has been changed successfully.",
    "success"
  );
}
