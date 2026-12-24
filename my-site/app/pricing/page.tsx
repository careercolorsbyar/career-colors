
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import PricingContent from "./PricingContent";
import { getPublishedPageContent } from "@/lib/website-editor";
import { DEFAULT_PRICING_CONTENT, type PricingPageContent } from "@/lib/website-content";
import LoadingScreen from "../components/LoadingScreen";
import type { Metadata } from "next";
import { getSiteUrl, publicAlternates } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import { breadcrumbSchema, serviceSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Career Guidance Packages",
  description:
    "Explore Career Colours career counselling and psychometric assessment packages for career guidance and student development.",
  alternates: publicAlternates("/pricing"),
};

async function PricingPackages() {
  await connection();

  const supabase = await createClient();

  const { data: packages, error } = await supabase
    .from("packages")
    .select(
      "id, name, description, original_price, discount_percentage, final_price, features, is_popular, display_order"
    )
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("PRICING ERROR DETAILS:", error);
  }

  const published = await getPublishedPageContent<PricingPageContent>("pricing", DEFAULT_PRICING_CONTENT);
  const content = { ...DEFAULT_PRICING_CONTENT, ...published };

  const siteUrl = getSiteUrl();
  const schemas = [
    ...(siteUrl
      ? [
          breadcrumbSchema([
            { name: "Home", url: siteUrl },
            { name: "Pricing", url: `${siteUrl}/pricing` },
          ]),
          serviceSchema(
            "Career counselling",
            "Career counselling and guidance services for students.",
            siteUrl
          ),
          serviceSchema(
            "Psychometric assessment",
            "Psychometric assessment services for career guidance.",
            siteUrl
          ),
        ]
      : []),
  ];

  return (
    <>
      {schemas.length > 0 && <JsonLd data={schemas} />}
      <PricingContent packages={error ? [] : packages ?? []} content={content} />
    </>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <PricingPackages />
    </Suspense>
  );
}
