
import Link from "next/link";

import { getPublishedPageContent } from "../../lib/website-editor";
import type { Metadata } from "next";
import { getSiteUrl, publicAlternates } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import { breadcrumbSchema } from "@/lib/structured-data";
import {
  DEFAULT_ABOUT_CONTENT,
  type AboutPageContent,
} from "../../lib/website-content";

export const metadata: Metadata = {
  title: "About Career Colours",
  description:
    "Learn about Career Colours career counselling, psychometric assessment and personalised career guidance for student development.",
  alternates: publicAlternates("/about"),
};

function normalizeAboutContent(
  saved: Partial<AboutPageContent>
): AboutPageContent {
  return {
    ...DEFAULT_ABOUT_CONTENT,
    ...saved,

    marqueeWords:
      Array.isArray(saved.marqueeWords) && saved.marqueeWords.length > 0
        ? saved.marqueeWords
        : DEFAULT_ABOUT_CONTENT.marqueeWords,

    philosophyParagraphs:
      Array.isArray(saved.philosophyParagraphs) &&
      saved.philosophyParagraphs.length > 0
        ? saved.philosophyParagraphs
        : DEFAULT_ABOUT_CONTENT.philosophyParagraphs,

    dimensions:
      Array.isArray(saved.dimensions) && saved.dimensions.length > 0
        ? saved.dimensions
        : DEFAULT_ABOUT_CONTENT.dimensions,
  };
}

export default async function AboutPage() {
  const savedContent =
    await getPublishedPageContent<AboutPageContent>(
      "about",
      DEFAULT_ABOUT_CONTENT
    );

  const content = normalizeAboutContent(savedContent);
  const siteUrl = getSiteUrl();

  return (
    <>
      {siteUrl && (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", url: siteUrl },
            { name: "About", url: `${siteUrl}/about` },
          ])}
        />
      )}
      <section className="hero" id="top">
        <div className="hero-grid wrap">
          <div className="hero-copy">
            <p className="eyebrow">{content.heroEyebrow}</p>

            <h1>
              {content.heroHeading}
              <br />
              <em>{content.heroHighlight}</em>
              <br />
              {content.heroEnding}
            </h1>

            <p className="hero-lede">{content.heroDescription}</p>

            <div className="cta-row">
              <Link
                className="btn btn-dark"
                href={content.exploreButtonUrl}
              >
                {content.exploreButtonText} <b>→</b>
              </Link>

              <Link
                className="text-link"
                href={content.founderButtonUrl}
              >
                {content.founderButtonText}
              </Link>
              <Link className="text-link" href="/pricing">
                Explore Career Guidance Packages
              </Link>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-a" />
            <div className="orbit orbit-b" />

            <div className="color-card card-cyan">
              SELF
              <br />
              <b>AWARENESS</b>
            </div>

            <div className="color-card card-pink">
              PERSONAL
              <br />
              <b>POTENTIAL</b>
            </div>

            <div className="color-card card-yellow">
              CAREER
              <br />
              <b>CLARITY</b>
            </div>

            <div className="hero-monogram">CC</div>
          </div>
        </div>

        <div className="marquee">
          <div>
            {[...content.marqueeWords, ...content.marqueeWords].map(
              (word, index) => (
                <span key={`${word}-${index}`}>
                  {word}
                  <i>✦</i>
                </span>
              )
            )}
          </div>
        </div>
      </section>

      <section className="section philosophy" id="philosophy">
        <div className="wrap">
          <p className="kicker">{content.philosophyKicker}</p>

          <h2>
            {content.philosophyHeading}
            <br />
            <em>{content.philosophyHighlight}</em>
          </h2>

          <div className="philosophy-grid">
            <p className="lead">{content.philosophyLead}</p>

            <div>
              {content.philosophyParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section approach" id="approach">
        <div className="wrap">
          <div className="section-heading">
            <p className="kicker">{content.approachKicker}</p>
            <h2>{content.approachHeading}</h2>
          </div>

          <div className="approach-grid">
            {content.dimensions.map((dimension, index) => (
              <article
                className="dimension"
                key={`${dimension.number}-${index}`}
              >
                <span>{dimension.number}</span>
                <h3>{dimension.title}</h3>
                <p>{dimension.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
