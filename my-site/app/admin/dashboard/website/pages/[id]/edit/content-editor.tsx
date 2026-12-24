
"use client";

import { useEffect, useRef, useState } from "react";
import { updatePageContent } from "../../../content-actions";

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

type Props = {
  id: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  heading: string;
  subheading: string;
  description: string;
  buttonText: string;
  buttonUrl: string;
  initialDesign: Partial<Design>;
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

export default function ContentEditor({
  id,
  title,
  seoTitle: initialSeoTitle,
  seoDescription: initialSeoDescription,
  heading: initialHeading,
  subheading: initialSubheading,
  description: initialDescription,
  buttonText: initialButtonText,
  buttonUrl: initialButtonUrl,
  initialDesign,
}: Props) {
  const previewRef = useRef<HTMLIFrameElement>(null);

  const [heading, setHeading] = useState(initialHeading);
  const [subheading, setSubheading] = useState(initialSubheading);
  const [description, setDescription] = useState(initialDescription);
  const [buttonText, setButtonText] = useState(initialButtonText);
  const [buttonUrl, setButtonUrl] = useState(initialButtonUrl);
  const [seoTitle, setSeoTitle] = useState(initialSeoTitle);
  const [seoDescription, setSeoDescription] = useState(initialSeoDescription);

  const [design, setDesign] = useState<Design>({
    ...defaultDesign,
    ...initialDesign,
  });

  function updateDesign<K extends keyof Design>(
    key: K,
    value: Design[K]
  ) {
    setDesign((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  const previewContent = {
    heading,
    subheading,
    description,
    buttonText,
    buttonUrl,
    design,
  };

  function sendPreviewUpdate() {
    previewRef.current?.contentWindow?.postMessage(
      {
        type: "CAREERCOLORS_PREVIEW_UPDATE",
        content: previewContent,
      },
      window.location.origin
    );
  }

  useEffect(() => {
    sendPreviewUpdate();
  }, [
    heading,
    subheading,
    description,
    buttonText,
    buttonUrl,
    design,
  ]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
        gap: "24px",
        alignItems: "start",
      }}
    >
      <section style={panelStyle}>
        <h2>Website Editor</h2>

        <p style={{ color: "#666", fontSize: "13px" }}>
          Editing: {title}
        </p>

        <form action={updatePageContent}>
          <input type="hidden" name="id" value={id} />

          <h3 style={sectionHeading}>SEO Settings</h3>

          <label style={labelStyle}>
            SEO Title
            <input
              name="seoTitle"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            SEO Meta Description
            <textarea
              name="seoDescription"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              rows={3}
              style={inputStyle}
            />
          </label>

          <hr style={dividerStyle} />

          <h3 style={sectionHeading}>Page Content</h3>

          <label style={labelStyle}>
            Main heading
            <input
              name="heading"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              required
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            Subheading
            <input
              name="subheading"
              value={subheading}
              onChange={(e) => setSubheading(e.target.value)}
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            Description
            <textarea
              name="description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            Button text
            <input
              name="buttonText"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            Button URL
            <input
              name="buttonUrl"
              value={buttonUrl}
              onChange={(e) => setButtonUrl(e.target.value)}
              style={inputStyle}
            />
          </label>

          <hr style={dividerStyle} />

          <h3 style={sectionHeading}>Typography</h3>

          <label style={labelStyle}>
            Font family
            <select
              name="fontFamily"
              value={design.fontFamily}
              onChange={(e) =>
                updateDesign("fontFamily", e.target.value)
              }
              style={inputStyle}
            >
              <option value="Arial">Arial</option>
              <option value="Arial Black">Arial Black</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
              <option value="Tahoma">Tahoma</option>
              <option value="Trebuchet MS">Trebuchet MS</option>
              <option value="Times New Roman">Times New Roman</option>
            </select>
          </label>

          <label style={labelStyle}>
            Heading size: {design.headingSize}px
            <input
              name="headingSize"
              type="range"
              min="20"
              max="72"
              value={design.headingSize}
              onChange={(e) =>
                updateDesign("headingSize", Number(e.target.value))
              }
              style={rangeStyle}
            />
          </label>

          <label style={labelStyle}>
            Body text size: {design.bodySize}px
            <input
              name="bodySize"
              type="range"
              min="12"
              max="30"
              value={design.bodySize}
              onChange={(e) =>
                updateDesign("bodySize", Number(e.target.value))
              }
              style={rangeStyle}
            />
          </label>

          <hr style={dividerStyle} />

          <h3 style={sectionHeading}>Colours</h3>

          <label style={labelStyle}>
            Text colour
            <input
              name="textColor"
              type="color"
              value={design.textColor}
              onChange={(e) =>
                updateDesign("textColor", e.target.value)
              }
              style={colorInputStyle}
            />
          </label>

          <label style={labelStyle}>
            Background colour
            <input
              name="backgroundColor"
              type="color"
              value={design.backgroundColor}
              onChange={(e) =>
                updateDesign("backgroundColor", e.target.value)
              }
              style={colorInputStyle}
            />
          </label>

          <label style={labelStyle}>
            Button background
            <input
              name="buttonColor"
              type="color"
              value={design.buttonColor}
              onChange={(e) =>
                updateDesign("buttonColor", e.target.value)
              }
              style={colorInputStyle}
            />
          </label>

          <label style={labelStyle}>
            Button text colour
            <input
              name="buttonTextColor"
              type="color"
              value={design.buttonTextColor}
              onChange={(e) =>
                updateDesign("buttonTextColor", e.target.value)
              }
              style={colorInputStyle}
            />
          </label>

          <hr style={dividerStyle} />

          <h3 style={sectionHeading}>Spacing</h3>

          <label style={labelStyle}>
            Section padding: {design.sectionPadding}px
            <input
              name="sectionPadding"
              type="range"
              min="20"
              max="160"
              value={design.sectionPadding}
              onChange={(e) =>
                updateDesign("sectionPadding", Number(e.target.value))
              }
              style={rangeStyle}
            />
          </label>

          <button type="submit" style={saveButtonStyle}>
            Save Page Design
          </button>
        </form>
      </section>

      <section style={previewPanelStyle}>
        <div style={previewHeaderStyle}>
          <strong>Live Website Preview</strong>
          <span style={{ fontSize: "12px", color: "#666" }}>
            Changes appear as you edit
          </span>
        </div>

        <iframe
          ref={previewRef}
          src={`/website-preview/${id}`}
          title="CareerColours website preview"
          onLoad={sendPreviewUpdate}
          style={iframeStyle}
        />
      </section>
    </div>
  );
}

const panelStyle = {
  background: "#ffffff",
  color: "#222222",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "22px",
};

const labelStyle = {
  display: "block",
  marginTop: "18px",
  fontWeight: 600,
  fontSize: "14px",
};

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "11px",
  marginTop: "7px",
  border: "1px solid #d1d5db",
  borderRadius: "7px",
  fontSize: "14px",
  background: "#ffffff",
  color: "#222222",
};

const sectionHeading = {
  marginTop: "25px",
  fontSize: "17px",
};

const dividerStyle = {
  marginTop: "25px",
  border: "none",
  borderTop: "1px solid #e5e7eb",
};

const rangeStyle = {
  display: "block",
  width: "100%",
  marginTop: "10px",
};

const colorInputStyle = {
  display: "block",
  width: "100%",
  height: "42px",
  marginTop: "7px",
  cursor: "pointer",
};

const saveButtonStyle = {
  marginTop: "28px",
  width: "100%",
  padding: "13px",
  background: "#173F35",
  color: "#ffffff",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer",
  fontWeight: 600,
};

const previewPanelStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  overflow: "hidden",
  background: "#ffffff",
  minWidth: 0,
};

const previewHeaderStyle = {
  padding: "15px 20px",
  background: "#f3f4f6",
  borderBottom: "1px solid #e5e7eb",
  display: "flex",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap" as const,
};

const iframeStyle = {
  display: "block",
  width: "100%",
  height: "750px",
  border: "none",
  background: "#f5f3ec",
};
