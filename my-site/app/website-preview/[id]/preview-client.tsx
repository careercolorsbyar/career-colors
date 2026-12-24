
"use client";

import { useEffect, useState } from "react";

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

type Props = {
  initialTitle: string;
  initialContent: PageContent;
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

export default function WebsitePreview({
  initialTitle,
  initialContent,
}: Props) {
  const [content, setContent] = useState(initialContent);

  const design = {
    ...defaultDesign,
    ...content.design,
  };

  useEffect(() => {
    function receiveChanges(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== "CAREERCOLORS_PREVIEW_UPDATE") return;

      setContent(event.data.content);
    }

    window.addEventListener("message", receiveChanges);

    return () => {
      window.removeEventListener("message", receiveChanges);
    };
  }, []);

  return (
    <main
      style={{
        minHeight: "70vh",
        maxWidth: "1100px",
        margin: "0 auto",
        padding: `${design.sectionPadding}px 24px`,
        width: "100%",
        boxSizing: "border-box",
        backgroundColor: design.backgroundColor,
        color: design.textColor,
        fontFamily: design.fontFamily,
      }}
    >
      <div style={{ maxWidth: "750px" }}>
        <h1
          style={{
            fontSize: `${design.headingSize}px`,
            lineHeight: 1.2,
            fontWeight: 700,
            marginBottom: "20px",
            color: design.textColor,
          }}
        >
          {content.heading || initialTitle}
        </h1>

        {content.subheading && (
          <h2
            style={{
              marginTop: "20px",
              color: design.textColor,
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
              background: design.buttonColor,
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
    </main>
  );
}
