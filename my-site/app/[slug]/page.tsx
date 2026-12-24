
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import LoadingScreen from "../components/LoadingScreen";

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
  params: Promise<{ slug: string }>;
};

const defaultDesign: Design = {
  fontFamily: "Arial",
  headingSize: 42,
  bodySize: 17,
  textColor: "#1d1c18",
  backgroundColor: "#f5f3ec",
  buttonColor: "#16775a",
  buttonTextColor: "#ffffff",
  sectionPadding: 80,
};

async function DynamicPageContent({ params }: PageProps) {
  await connection();

  const { slug } = await params;
  const supabase = await createClient();

  const { data: page, error } = await supabase
    .from("website_pages")
    .select("title, content")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !page) {
    notFound();
  }

  const content = (page.content || {}) as PageContent;

  const design: Design = {
    ...defaultDesign,
    ...content.design,
  };

  const heading = content.heading || page.title;

  return (
    <main
      style={{
        width: "100%",
        minHeight: "70vh",
        boxSizing: "border-box",
        backgroundColor: design.backgroundColor,
        color: design.textColor,
        fontFamily: design.fontFamily,
      }}
    >
      <div
        style={{
          maxWidth: "1100px",
          width: "100%",
          boxSizing: "border-box",
          margin: "0 auto",
          padding: `${design.sectionPadding}px 24px`,
        }}
      >
        <div style={{ maxWidth: "750px" }}>
          <h1
            style={{
              fontSize: `${design.headingSize}px`,
              fontWeight: 700,
              lineHeight: 1.2,
              marginBottom: "20px",
              color: design.textColor,
            }}
          >
            {heading}
          </h1>

          {content.subheading && (
            <h2
              style={{
                marginTop: "20px",
                color: design.textColor,
                fontWeight: 600,
              }}
            >
              {content.subheading}
            </h2>
          )}

          {content.description && (
            <p
              style={{
                marginTop: "20px",
                fontSize: `${design.bodySize}px`,
                lineHeight: 1.8,
                color: design.textColor,
              }}
            >
              {content.description}
            </p>
          )}

          {content.buttonText && content.buttonUrl && (
            <a
              href={content.buttonUrl}
              style={{
                display: "inline-block",
                marginTop: "25px",
                padding: "14px 26px",
                backgroundColor: design.buttonColor,
                color: design.buttonTextColor,
                borderRadius: "8px",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              {content.buttonText}
            </a>
          )}
        </div>
      </div>
    </main>
  );
}

export default function DynamicWebsitePage({ params }: PageProps) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <DynamicPageContent params={params} />
    </Suspense>
  );
}
