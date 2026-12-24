
"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import type { HomePageContent } from "@/lib/website-content";
import styles from "./ThinkingChallenge.module.css";

type Props = {
  content: HomePageContent;
};

export default function ThinkingChallenge({ content }: Props) {
  const router = useRouter();

  const challenges = content.questions;

  const [phase, setPhase] = useState<"challenge" | "results">("challenge");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [cardMotion, setCardMotion] = useState<"" | "exit" | "enter">("");

  const current = challenges[questionIndex];

  const isCorrect = Boolean(
    current && selected === current.answer
  );

  const start = () => {
    setQuestionIndex(0);
    setSelected("");
    setSubmitted(false);
    setScore(0);
    setCardMotion("");
    setPhase("challenge");
  };

  const submitAnswer = () => {
    if (!selected || submitted || !current) return;

    setSubmitted(true);

    if (selected === current.answer) {
      setScore((value) => value + 1);
    }
  };

  const advance = () => {
    if (cardMotion || !current) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    setCardMotion("exit");

    window.setTimeout(() => {
      if (questionIndex === challenges.length - 1) {
        setCardMotion("");
        setPhase("results");
        return;
      }

      setQuestionIndex((value) => value + 1);
      setSelected("");
      setSubmitted(false);
      setCardMotion("enter");

      window.setTimeout(
        () => setCardMotion(""),
        reduceMotion ? 0 : 560
      );
    }, reduceMotion ? 0 : 420);
  };

  if (challenges.length === 0) {
    return null;
  }

  return (
    <section
      className={styles.challengeSection}
      id="thinking-challenge"
    >
      <div className="wrap">
        {phase === "challenge" && current && (
          <>
            <div className={styles.sectionIntro}>
              <p className={styles.kicker}>
                {content.challengeEyebrow}
              </p>

              <h2>{content.challengeHeading}</h2>

              <p>{content.challengeDescription}</p>
            </div>

            <div className={styles.cardStage}>
              <div
                className={`${styles.challengeCard} ${
                  cardMotion === "exit"
                    ? styles.cardExit
                    : cardMotion === "enter"
                      ? styles.cardEnter
                      : ""
                }`}
              >
                <div className={styles.progressRow}>
                  <span>
                    {current.label} of {challenges.length}
                  </span>

                  <div className={styles.progressTrack}>
                    <i
                      style={{
                        width: `${
                          ((questionIndex + 1) /
                            challenges.length) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <p className={styles.kicker}>
                  {current.label} · {current.title}
                </p>

                <h2 className={styles.questionTitle}>
                  {current.question}
                </h2>

                <div
                  className={`${styles.options} ${
                    submitted
                      ? isCorrect
                        ? styles.correctSubmitted
                        : styles.incorrectSubmitted
                      : ""
                  }`}
                >
                  {current.options.map((option) => {
                    const isAnswer =
                      submitted && option === current.answer;

                    const isSelectedWrong =
                      submitted &&
                      option === selected &&
                      option !== current.answer;

                    return (
                      <button
                        type="button"
                        key={option}
                        disabled={
                          submitted || Boolean(cardMotion)
                        }
                        className={`${styles.option} ${
                          selected === option
                            ? styles.selected
                            : ""
                        } ${
                          isAnswer ? styles.answer : ""
                        } ${
                          isSelectedWrong ? styles.wrong : ""
                        }`}
                        onClick={() => setSelected(option)}
                      >
                        <span>{option}</span>

                        {isAnswer && (
                          <b aria-hidden="true">✓</b>
                        )}
                      </button>
                    );
                  })}
                </div>

                {!submitted ? (
                  <button
                    className={styles.primaryButton}
                    type="button"
                    disabled={!selected || Boolean(cardMotion)}
                    onClick={submitAnswer}
                  >
                    Submit Answer <span>→</span>
                  </button>
                ) : (
                  <div
                    className={`${styles.feedback} ${
                      isCorrect
                        ? styles.success
                        : styles.retry
                    }`}
                  >
                    {isCorrect && (
                      <div
                        className={styles.confetti}
                        aria-hidden="true"
                      >
                        {Array.from({ length: 12 }).map(
                          (_, index) => (
                            <i key={index} />
                          )
                        )}
                      </div>
                    )}

                    <div
                      className={styles.feedbackIcon}
                      aria-hidden="true"
                    >
                      {isCorrect ? "✓" : "!"}
                    </div>

                    <div>
                      <strong>
                        {isCorrect
                          ? "Excellent! You looked beyond the obvious."
                          : "Not quite! Sometimes our first instinct needs a second look."}
                      </strong>

                      <p>{current.explanation}</p>

                      <small>
                        Thinking skill: {current.skill}
                      </small>
                    </div>

                    <button
                      className={styles.secondaryButton}
                      type="button"
                      disabled={Boolean(cardMotion)}
                      onClick={advance}
                    >
                      {questionIndex === challenges.length - 1
                        ? "View Results"
                        : "Next Challenge"}{" "}
                      <span>→</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {phase === "results" && (
          <div className={styles.resultsCard}>
            <p className={styles.kicker}>
              {content.resultsEyebrow}
            </p>

            <h2>{content.resultsHeading}</h2>

            <div className={styles.resultsGrid}>
              <div className={styles.scoreColumn}>
                <div
                  className={styles.scoreRing}
                  style={
                    {
                      "--score": `${
                        (score / challenges.length) * 360
                      }deg`,
                    } as CSSProperties
                  }
                >
                  <div>
                    <strong>
                      {score}/{challenges.length}
                    </strong>
                    <span>MCQ score</span>
                  </div>
                </div>
              </div>

              <div className={styles.resultsSummary}>
                <p className={styles.resultLead}>
                  {content.resultsDisclaimer}
                </p>

                <h3>{content.resultsSkillsHeading}</h3>

                <ul className={styles.skillList}>
                  {content.resultsSkills.map(
                    (skill, index) => (
                      <li key={`${skill}-${index}`}>
                        {skill}
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>

            <div className={styles.resultsActions}>
              <button
                className={styles.primaryButton}
                type="button"
                onClick={start}
              >
                Try Again <span>↻</span>
              </button>

              <button
                className={styles.secondaryButton}
                type="button"
                onClick={() => router.push("/pricing")}
              >
                Explore Career Colors <span>→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
