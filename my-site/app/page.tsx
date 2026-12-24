
import Image from "next/image";
import Link from "next/link";
import ThinkingChallenge from "./components/ThinkingChallenge";
import styles from "./page.module.css";
import type { Metadata } from "next";
import { getSiteUrl, publicAlternates } from "@/lib/seo";
import JsonLd from "./components/JsonLd";
import { organizationSchema, websiteSchema } from "@/lib/structured-data";

import { getPublishedPageContent } from "../lib/website-editor";
import {
  DEFAULT_HOME_CONTENT,
  type HomePageContent,
} from "@/lib/website-content";

export const metadata: Metadata = {
  title: "Career Guidance & Psychometric Assessment",
  description:
    "Career Colours offers career counselling, career guidance and psychometric assessment to help students make informed academic and career decisions.",
  alternates: publicAlternates("/"),
  openGraph: {
    title: "Career Guidance & Psychometric Assessment",
    description:
      "Career Colours offers career counselling, career guidance and psychometric assessment to help students make informed academic and career decisions.",
  },
  twitter: {
    title: "Career Guidance & Psychometric Assessment",
    description:
      "Career Colours offers career counselling, career guidance and psychometric assessment to help students make informed academic and career decisions.",
  },
};

function normalizeHomeContent(
  value: Record<string, unknown>
): HomePageContent {
  return {
    ...DEFAULT_HOME_CONTENT,
    ...value,

    portraitImage:
      typeof value.portraitImage === "string"
        ? value.portraitImage
        : DEFAULT_HOME_CONTENT.portraitImage,

    portraitAlt:
      typeof value.portraitAlt === "string"
        ? value.portraitAlt
        : DEFAULT_HOME_CONTENT.portraitAlt,

    founderButtonText:
      typeof value.founderButtonText === "string"
        ? value.founderButtonText
        : DEFAULT_HOME_CONTENT.founderButtonText,

    founderButtonUrl:
      typeof value.founderButtonUrl === "string"
        ? value.founderButtonUrl
        : DEFAULT_HOME_CONTENT.founderButtonUrl,

    aboutButtonText:
      typeof value.aboutButtonText === "string"
        ? value.aboutButtonText
        : DEFAULT_HOME_CONTENT.aboutButtonText,

    aboutButtonUrl:
      typeof value.aboutButtonUrl === "string"
        ? value.aboutButtonUrl
        : DEFAULT_HOME_CONTENT.aboutButtonUrl,

    challengeEyebrow:
      typeof value.challengeEyebrow === "string"
        ? value.challengeEyebrow
        : DEFAULT_HOME_CONTENT.challengeEyebrow,

    challengeHeading:
      typeof value.challengeHeading === "string"
        ? value.challengeHeading
        : DEFAULT_HOME_CONTENT.challengeHeading,

    challengeDescription:
      typeof value.challengeDescription === "string"
        ? value.challengeDescription
        : DEFAULT_HOME_CONTENT.challengeDescription,

    resultsEyebrow:
      typeof value.resultsEyebrow === "string"
        ? value.resultsEyebrow
        : DEFAULT_HOME_CONTENT.resultsEyebrow,

    resultsHeading:
      typeof value.resultsHeading === "string"
        ? value.resultsHeading
        : DEFAULT_HOME_CONTENT.resultsHeading,

    resultsDisclaimer:
      typeof value.resultsDisclaimer === "string"
        ? value.resultsDisclaimer
        : DEFAULT_HOME_CONTENT.resultsDisclaimer,

    resultsSkillsHeading:
      typeof value.resultsSkillsHeading === "string"
        ? value.resultsSkillsHeading
        : DEFAULT_HOME_CONTENT.resultsSkillsHeading,

    questions: Array.isArray(value.questions)
      ? (value.questions as HomePageContent["questions"])
      : DEFAULT_HOME_CONTENT.questions,

    resultsSkills: Array.isArray(value.resultsSkills)
      ? value.resultsSkills.filter(
          (skill): skill is string =>
            typeof skill === "string"
        )
      : DEFAULT_HOME_CONTENT.resultsSkills,
  };
}

export default async function Home() {
  const savedContent = await getPublishedPageContent(
    "home",
    DEFAULT_HOME_CONTENT
  );

  const content = normalizeHomeContent(savedContent);

  const siteUrl = getSiteUrl();

  return (
    <main className={styles.homePage}>
      {siteUrl && (
        <JsonLd data={[organizationSchema(siteUrl), websiteSchema(siteUrl)]} />
      )}
      <section
        className={styles.portraitSection}
        aria-label="Career Colors"
      >
        <div
          className={styles.backgroundMotion}
          aria-hidden="true"
        />

        <h1 className={styles.aasthaThought}>
          Career Guidance That Helps Students Discover Their Potential
        </h1>
      
        <p className={styles.discoveryThought}>
          Stop guessing. Start discovering!
        </p>

        <div className={styles.portraitStage}>
          <div className={styles.orbitOne} aria-hidden="true" />
          <div className={styles.orbitTwo} aria-hidden="true" />

          <div className={styles.portraitFrame}>
            <Image
              src={content.portraitImage}
              alt={content.portraitAlt}
              fill
              sizes="(max-width: 680px) 78vw, 460px"
              priority
            />
          </div>
        </div>

        <nav
          className={styles.primaryActions}
          aria-label="About Career Colors"
        >
          <Link
            className={styles.actionButton}
            href={content.founderButtonUrl}
          >
            {content.founderButtonText}
            <span aria-hidden="true">→</span>
          </Link>

          <Link
            className={styles.actionButton}
            href={content.aboutButtonUrl}
          >
            {content.aboutButtonText}
            <span aria-hidden="true">→</span>
          </Link>
          <Link className="text-link" href="/pricing">
            Explore Career Guidance Packages
          </Link>
        </nav>
      </section>

      <section className={styles.guidanceSection} aria-label="College and career guidance">
        <div className={styles.guidanceArtwork}>
          <div className={styles.guidanceAccent} aria-hidden="true" />
          <Image
            src="/images/college-slope-guidance.png"
            alt="A student deciding their own career slope"
            fill
            sizes="(max-width: 900px) 92vw, 68vw"
          />
        </div>
      </section>

      <ThinkingChallenge content={content} />
    </main>
  );
}
