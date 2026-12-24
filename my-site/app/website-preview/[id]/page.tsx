
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminPage } from "@/app/admin/dashboard/requireAdminPage";
import LoadingScreen from "../../components/LoadingScreen";
import WebsitePreview from "./preview-client";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function PreviewContent({ params }: PageProps) {
  await requireAdminPage("website");

  const { id } = await params;
  const supabase = createAdminClient();

  const { data: page, error } = await supabase
    .from("website_pages")
    .select("title, content")
    .eq("id", id)
    .maybeSingle();

  if (error || !page) {
    notFound();
  }

  return (
    <WebsitePreview
      initialTitle={page.title}
      initialContent={page.content || {}}
    />
  );
}

export default function WebsitePreviewPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <PreviewContent params={params} />
    </Suspense>
  );
}
