
import Image from "next/image";
import Link from "next/link";
import ThinkingChallenge from "./components/ThinkingChallenge";
import styles from "./page.module.css";

import { getPublishedPageContent } from "../lib/website-editor";
import {
  DEFAULT_HOME_CONTENT,
  type HomePageContent,
} from "@/lib/website-content";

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

  return (
    <main className={styles.homePage}>
      <section
        className={styles.portraitSection}
        aria-label="Career Colors"
      >
        <div
          className={styles.backgroundMotion}
          aria-hidden="true"
        />

        <p className={styles.aasthaThought}>
          The right guidance today can prevent years of confusion tomorrow.
        </p>
      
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
