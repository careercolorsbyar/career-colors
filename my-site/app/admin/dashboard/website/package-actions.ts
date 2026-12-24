
"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "../requireAdminPage";
import { redirect } from "next/navigation";

function packageRedirect(error?: string, success?: string): never {
  const params = new URLSearchParams();

  if (error) params.set("packageError", error);
  if (success) params.set("packageSuccess", success);

  redirect(`/admin/dashboard/website?${params.toString()}`);
}

function validatePackage(formData: FormData) {
  const id = String(formData.get("id") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();

  const originalPrice = Number(formData.get("originalPrice"));
  const discountPercentage = Number(formData.get("discountPercentage"));
  const finalPrice = Number(formData.get("finalPrice"));

  const featuresText = String(formData.get("features") || "");
  const isPopular = formData.get("isPopular") === "on";
  const isActive = formData.get("isActive") === "on";
  const displayOrder = Number(formData.get("displayOrder"));

  if (!id || !name || !description) {
    throw new Error("Please complete all required package fields.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    throw new Error(
      "Package ID must contain lowercase letters, numbers and hyphens only."
    );
  }

  if (
    !Number.isInteger(originalPrice) ||
    !Number.isInteger(finalPrice) ||
    !Number.isInteger(discountPercentage) ||
    !Number.isInteger(displayOrder)
  ) {
    throw new Error("Please enter valid whole numbers for package values.");
  }

  if (
    originalPrice < 0 ||
    finalPrice < 0 ||
    discountPercentage < 0 ||
    discountPercentage > 100 ||
    displayOrder < 0
  ) {
    throw new Error("Please enter valid prices, discounts and display order.");
  }

  if (finalPrice > originalPrice) {
    throw new Error("Final price cannot be greater than original price.");
  }

  const features = featuresText
    .split("\n")
    .map((feature) => feature.trim())
    .filter(Boolean);

  if (features.length === 0) {
    throw new Error("Please add at least one package feature.");
  }

  return {
    id,
    name,
    description,
    original_price: originalPrice,
    discount_percentage: discountPercentage,
    final_price: finalPrice,
    features,
    is_popular: isPopular,
    is_active: isActive,
    display_order: displayOrder,
    updated_at: new Date().toISOString(),
  };
}

export async function createPackage(formData: FormData) {
  await requireAdminPage("website");

  try {
    const packageData = validatePackage(formData);
    const adminClient = createAdminClient();

    const { data: existingPackage } = await adminClient
      .from("packages")
      .select("id")
      .eq("id", packageData.id)
      .maybeSingle();

    if (existingPackage) {
      packageRedirect("A package with this ID already exists.");
    }

    const { error } = await adminClient
      .from("packages")
      .insert(packageData);

    if (error) throw new Error(error.message);
  } catch (error) {
    packageRedirect(
      error instanceof Error ? error.message : "Could not create package."
    );
  }

  packageRedirect(undefined, "Package created successfully.");
}

export async function updatePackage(formData: FormData) {
  await requireAdminPage("website");

  try {
    const packageData = validatePackage(formData);
    const adminClient = createAdminClient();

    const { error } = await adminClient
      .from("packages")
      .update({
        name: packageData.name,
        description: packageData.description,
        original_price: packageData.original_price,
        discount_percentage: packageData.discount_percentage,
        final_price: packageData.final_price,
        features: packageData.features,
        is_popular: packageData.is_popular,
        is_active: packageData.is_active,
        display_order: packageData.display_order,
        updated_at: packageData.updated_at,
      })
      .eq("id", packageData.id);

    if (error) throw new Error(error.message);
  } catch (error) {
    packageRedirect(
      error instanceof Error ? error.message : "Could not update package."
    );
  }

  packageRedirect(undefined, "Package updated successfully.");
}

export async function deletePackage(formData: FormData) {
  await requireAdminPage("website");

  const packageId = String(formData.get("id") || "").trim();

  if (!packageId) {
    packageRedirect("Package ID is missing.");
  }

  const adminClient = createAdminClient();

  // Keep packages that are referenced by existing orders.
  const { data: existingOrders, error: ordersError } = await adminClient
    .from("package_orders")
    .select("id")
    .eq("package_id", packageId)
    .limit(1);

  if (ordersError) {
    packageRedirect("Could not verify existing package orders.");
  }

  if (existingOrders && existingOrders.length > 0) {
    packageRedirect(
      "This package has existing orders. Unpublish it instead of deleting it."
    );
  }

  const { error } = await adminClient
    .from("packages")
    .delete()
    .eq("id", packageId);

  if (error) {
    packageRedirect("Could not delete package: " + error.message);
  }

  packageRedirect(undefined, "Package deleted successfully.");
}
