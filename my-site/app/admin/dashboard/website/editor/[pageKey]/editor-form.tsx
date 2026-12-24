
"use client";

import { useEffect, useState } from "react";
import {
  savePageDraft,
  publishPageDraft,
} from "../../editor-actions";

import {
  DEFAULT_HOME_CONTENT,
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_FOUNDER_CONTENT,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_PRICING_CONTENT,
  DEFAULT_TESTIMONIALS_CONTENT,
  type HomePageContent,
  type ChallengeQuestion,
  type AboutPageContent,
  type AboutDimension,
  type FounderPageContent,
  type ContactPageContent,
  type PricingPageContent,
  type TestimonialsPageContent,
} from "@/lib/website-content";

import styles from "../../../page.module.css";

/* -------------------------------------------------------
   TYPES
------------------------------------------------------- */

type EditorContent = {
  eyebrow: string;
  heading: string;
  subheading: string;
  description: string;
  buttonText: string;
  buttonUrl: string;
};

type Props = {
  pageKey: string;
  pageTitle: string;
  initialDraft: Record<string, unknown>;
  initialPublished: Record<string, unknown>;
  isPublished: boolean;
};

/* -------------------------------------------------------
   COMMON HELPERS
------------------------------------------------------- */

function getText(
  content: Record<string, unknown>,
  key: keyof EditorContent
): string {
  const value = content[key];
  return typeof value === "string" ? value : "";
}

function createContent(
  content: Record<string, unknown>
): EditorContent {
  return {
    eyebrow: getText(content, "eyebrow"),
    heading: getText(content, "heading"),
    subheading: getText(content, "subheading"),
    description: getText(content, "description"),
    buttonText: getText(content, "buttonText"),
    buttonUrl: getText(content, "buttonUrl"),
  };
}

function getString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

/* -------------------------------------------------------
   HOME CONTENT NORMALIZER
------------------------------------------------------- */

function createHomeContent(
  content: Record<string, unknown>
): HomePageContent {
  const rawQuestions = Array.isArray(content.questions)
    ? content.questions
    : [];

  const questions: ChallengeQuestion[] =
    rawQuestions.length > 0
      ? rawQuestions.map((item, index) => {
          const question =
            item && typeof item === "object"
              ? (item as Record<string, unknown>)
              : {};

          const fallback =
            DEFAULT_HOME_CONTENT.questions[index] ||
            DEFAULT_HOME_CONTENT.questions[0];

          return {
            label: getString(
              question.label,
              `Challenge ${index + 1}`
            ),
            title: getString(question.title, fallback.title),
            question: getString(
              question.question,
              fallback.question
            ),
            options: Array.isArray(question.options)
              ? question.options.filter(
                  (option): option is string =>
                    typeof option === "string"
                )
              : [...fallback.options],
            answer: getString(question.answer, fallback.answer),
            explanation: getString(
              question.explanation,
              fallback.explanation
            ),
            skill: getString(question.skill, fallback.skill),
          };
        })
      : DEFAULT_HOME_CONTENT.questions.map((question) => ({
          ...question,
          options: [...question.options],
        }));

  return {
    ...DEFAULT_HOME_CONTENT,
    ...content,

    portraitImage: getString(
      content.portraitImage,
      DEFAULT_HOME_CONTENT.portraitImage
    ),
    portraitAlt: getString(
      content.portraitAlt,
      DEFAULT_HOME_CONTENT.portraitAlt
    ),
    founderButtonText: getString(
      content.founderButtonText,
      DEFAULT_HOME_CONTENT.founderButtonText
    ),
    founderButtonUrl: getString(
      content.founderButtonUrl,
      DEFAULT_HOME_CONTENT.founderButtonUrl
    ),
    aboutButtonText: getString(
      content.aboutButtonText,
      DEFAULT_HOME_CONTENT.aboutButtonText
    ),
    aboutButtonUrl: getString(
      content.aboutButtonUrl,
      DEFAULT_HOME_CONTENT.aboutButtonUrl
    ),
    challengeEyebrow: getString(
      content.challengeEyebrow,
      DEFAULT_HOME_CONTENT.challengeEyebrow
    ),
    challengeHeading: getString(
      content.challengeHeading,
      DEFAULT_HOME_CONTENT.challengeHeading
    ),
    challengeDescription: getString(
      content.challengeDescription,
      DEFAULT_HOME_CONTENT.challengeDescription
    ),
    questions,
    resultsEyebrow: getString(
      content.resultsEyebrow,
      DEFAULT_HOME_CONTENT.resultsEyebrow
    ),
    resultsHeading: getString(
      content.resultsHeading,
      DEFAULT_HOME_CONTENT.resultsHeading
    ),
    resultsDisclaimer: getString(
      content.resultsDisclaimer,
      DEFAULT_HOME_CONTENT.resultsDisclaimer
    ),
    resultsSkillsHeading: getString(
      content.resultsSkillsHeading,
      DEFAULT_HOME_CONTENT.resultsSkillsHeading
    ),
    resultsSkills: Array.isArray(content.resultsSkills)
      ? content.resultsSkills.filter(
          (skill): skill is string =>
            typeof skill === "string"
        )
      : [...DEFAULT_HOME_CONTENT.resultsSkills],
  };
}

/* -------------------------------------------------------
   ABOUT CONTENT NORMALIZER
------------------------------------------------------- */

function createAboutContent(
  content: Record<string, unknown>
): AboutPageContent {
  const dimensions = Array.isArray(content.dimensions)
    ? content.dimensions.map((item, index) => {
        const dimension =
          item && typeof item === "object"
            ? (item as Record<string, unknown>)
            : {};

        const fallback =
          DEFAULT_ABOUT_CONTENT.dimensions[index] ||
          DEFAULT_ABOUT_CONTENT.dimensions[0];

        return {
          number: getString(
            dimension.number,
            String(index + 1).padStart(2, "0")
          ),
          title: getString(dimension.title, fallback.title),
          description: getString(
            dimension.description,
            fallback.description
          ),
        };
      })
    : DEFAULT_ABOUT_CONTENT.dimensions.map((item) => ({
        ...item,
      }));

  const stringArray = (
    value: unknown,
    fallback: string[]
  ): string[] =>
    Array.isArray(value)
      ? value.filter(
          (item): item is string =>
            typeof item === "string"
        )
      : [...fallback];

  return {
    ...DEFAULT_ABOUT_CONTENT,

    heroEyebrow: getString(
      content.heroEyebrow,
      DEFAULT_ABOUT_CONTENT.heroEyebrow
    ),
    heroHeading: getString(
      content.heroHeading,
      DEFAULT_ABOUT_CONTENT.heroHeading
    ),
    heroHighlight: getString(
      content.heroHighlight,
      DEFAULT_ABOUT_CONTENT.heroHighlight
    ),
    heroEnding: getString(
      content.heroEnding,
      DEFAULT_ABOUT_CONTENT.heroEnding
    ),
    heroDescription: getString(
      content.heroDescription,
      DEFAULT_ABOUT_CONTENT.heroDescription
    ),
    exploreButtonText: getString(
      content.exploreButtonText,
      DEFAULT_ABOUT_CONTENT.exploreButtonText
    ),
    exploreButtonUrl: getString(
      content.exploreButtonUrl,
      DEFAULT_ABOUT_CONTENT.exploreButtonUrl
    ),
    founderButtonText: getString(
      content.founderButtonText,
      DEFAULT_ABOUT_CONTENT.founderButtonText
    ),
    founderButtonUrl: getString(
      content.founderButtonUrl,
      DEFAULT_ABOUT_CONTENT.founderButtonUrl
    ),
    marqueeWords: stringArray(
      content.marqueeWords,
      DEFAULT_ABOUT_CONTENT.marqueeWords
    ),
    philosophyKicker: getString(
      content.philosophyKicker,
      DEFAULT_ABOUT_CONTENT.philosophyKicker
    ),
    philosophyHeading: getString(
      content.philosophyHeading,
      DEFAULT_ABOUT_CONTENT.philosophyHeading
    ),
    philosophyHighlight: getString(
      content.philosophyHighlight,
      DEFAULT_ABOUT_CONTENT.philosophyHighlight
    ),
    philosophyLead: getString(
      content.philosophyLead,
      DEFAULT_ABOUT_CONTENT.philosophyLead
    ),
    philosophyParagraphs: stringArray(
      content.philosophyParagraphs,
      DEFAULT_ABOUT_CONTENT.philosophyParagraphs
    ),
    approachKicker: getString(
      content.approachKicker,
      DEFAULT_ABOUT_CONTENT.approachKicker
    ),
    approachHeading: getString(
      content.approachHeading,
      DEFAULT_ABOUT_CONTENT.approachHeading
    ),
    dimensions,
  };
}

/* -------------------------------------------------------
   EDITOR ROUTING
------------------------------------------------------- */

export default function EditorForm(props: Props) {
  if (props.pageKey === "home") {
    return <HomeEditor {...props} />;
  }

  if (props.pageKey === "about") {
    return <AboutEditor {...props} />;
  }

  if (["founder", "contact", "pricing", "testimonials"].includes(props.pageKey)) {
    return <RemainingPagesEditor {...props} />;
  }

  return <GenericEditor {...props} />;
}

/* -------------------------------------------------------
   HOME PAGE EDITOR
------------------------------------------------------- */

function HomeEditor({
  pageKey,
  pageTitle,
  initialDraft,
  initialPublished,
  isPublished,
}: Props) {
  const [content, setContent] = useState<HomePageContent>(
    () => createHomeContent(initialDraft)
  );

  const [showPublished, setShowPublished] = useState(false);

  const publishedContent = createHomeContent(initialPublished);

  const previewContent = showPublished
    ? publishedContent
    : content;

  function updateField(
    field: keyof HomePageContent,
    value: string
  ) {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateQuestion(
    index: number,
    field: keyof ChallengeQuestion,
    value: string | string[]
  ) {
    setContent((previous) => ({
      ...previous,
      questions: previous.questions.map((question, i) =>
        i === index
          ? { ...question, [field]: value }
          : question
      ),
    }));
  }

  function addQuestion() {
    setContent((previous) => ({
      ...previous,
      questions: [
        ...previous.questions,
        {
          label: `Challenge ${previous.questions.length + 1}`,
          title: "New Challenge",
          question: "",
          options: [
            "Option 1",
            "Option 2",
            "Option 3",
            "Option 4",
          ],
          answer: "Option 1",
          explanation: "",
          skill: "",
        },
      ],
    }));
  }

  function deleteQuestion(index: number) {
    setContent((previous) => ({
      ...previous,
      questions: previous.questions.filter(
        (_, i) => i !== index
      ),
    }));
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    setContent((previous) => {
      const next = [...previous.questions];
      const target = index + direction;

      if (target < 0 || target >= next.length) {
        return previous;
      }

      [next[index], next[target]] = [
        next[target],
        next[index],
      ];

      return {
        ...previous,
        questions: next,
      };
    });
  }

  const serializedContent = JSON.stringify(content);

  return (
    <div>
      <div className={styles.accountForm}>
        <h3>Home Page Editor</h3>
        <p>
          Edit your Home page content below. Changes are saved
          as a draft until you publish them.
        </p>

        <form action={savePageDraft}>
          <input type="hidden" name="pageKey" value={pageKey} />
          <input
            type="hidden"
            name="content"
            value={serializedContent}
          />

          <div
            style={{
              display: "grid",
              gap: "22px",
              marginTop: "24px",
            }}
          >
            <h3>1. Portrait and navigation buttons</h3>

            <label>
              Portrait image path
              <input
                value={content.portraitImage}
                onChange={(event) =>
                  updateField("portraitImage", event.target.value)
                }
              />
            </label>

            <label>
              Portrait alternative text
              <input
                value={content.portraitAlt}
                onChange={(event) =>
                  updateField("portraitAlt", event.target.value)
                }
              />
            </label>

            <label>
              Founder button text
              <input
                value={content.founderButtonText}
                onChange={(event) =>
                  updateField("founderButtonText", event.target.value)
                }
              />
            </label>

            <label>
              Founder button URL
              <input
                value={content.founderButtonUrl}
                onChange={(event) =>
                  updateField("founderButtonUrl", event.target.value)
                }
              />
            </label>

            <label>
              About Us button text
              <input
                value={content.aboutButtonText}
                onChange={(event) =>
                  updateField("aboutButtonText", event.target.value)
                }
              />
            </label>

            <label>
              About Us button URL
              <input
                value={content.aboutButtonUrl}
                onChange={(event) =>
                  updateField("aboutButtonUrl", event.target.value)
                }
              />
            </label>

            <hr />

            <h3>2. Thinking Challenge introduction</h3>

            <label>
              Small heading
              <input
                value={content.challengeEyebrow}
                onChange={(event) =>
                  updateField("challengeEyebrow", event.target.value)
                }
              />
            </label>

            <label>
              Main heading
              <textarea
                rows={2}
                value={content.challengeHeading}
                onChange={(event) =>
                  updateField("challengeHeading", event.target.value)
                }
              />
            </label>

            <label>
              Description
              <textarea
                rows={5}
                value={content.challengeDescription}
                onChange={(event) =>
                  updateField("challengeDescription", event.target.value)
                }
              />
            </label>

            <hr />

            <h3>3. Thinking Challenge questions</h3>

            <p>
              Edit questions, change answer options, add questions,
              delete questions and change their order.
            </p>

            {content.questions.map((question, index) => (
              <div
                key={index}
                style={{
                  border: "1px solid #dedbd2",
                  borderRadius: "14px",
                  padding: "20px",
                  display: "grid",
                  gap: "14px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  <h4>Question {index + 1}</h4>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      disabled={index === 0}
                      onClick={() => moveQuestion(index, -1)}
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      className={styles.secondaryButton}
                      disabled={
                        index === content.questions.length - 1
                      }
                      onClick={() => moveQuestion(index, 1)}
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      className={styles.dangerButton}
                      onClick={() => deleteQuestion(index)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <label>
                  Challenge label
                  <input
                    value={question.label}
                    onChange={(event) =>
                      updateQuestion(index, "label", event.target.value)
                    }
                  />
                </label>

                <label>
                  Question title
                  <input
                    value={question.title}
                    onChange={(event) =>
                      updateQuestion(index, "title", event.target.value)
                    }
                  />
                </label>

                <label>
                  Question text
                  <textarea
                    rows={3}
                    value={question.question}
                    onChange={(event) =>
                      updateQuestion(
                        index,
                        "question",
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Answer options (one option per line)
                  <textarea
                    rows={4}
                    value={question.options.join("\n")}
                    onChange={(event) =>
                      updateQuestion(
                        index,
                        "options",
                        event.target.value
                          .split("\n")
                          .map((option) => option.trim())
                          .filter(Boolean)
                      )
                    }
                  />
                </label>

                <label>
                  Correct answer
                  <select
                    value={question.answer}
                    onChange={(event) =>
                      updateQuestion(
                        index,
                        "answer",
                        event.target.value
                      )
                    }
                  >
                    {question.options.map((option, optionIndex) => (
                      <option key={optionIndex} value={option}>
                        {option || `Option ${optionIndex + 1}`}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Explanation
                  <textarea
                    rows={3}
                    value={question.explanation}
                    onChange={(event) =>
                      updateQuestion(
                        index,
                        "explanation",
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Thinking skill
                  <input
                    value={question.skill}
                    onChange={(event) =>
                      updateQuestion(index, "skill", event.target.value)
                    }
                  />
                </label>
              </div>
            ))}

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={addQuestion}
            >
              + Add Question
            </button>

            <hr />

            <h3>4. Challenge results screen</h3>

            <label>
              Small heading
              <input
                value={content.resultsEyebrow}
                onChange={(event) =>
                  updateField("resultsEyebrow", event.target.value)
                }
              />
            </label>

            <label>
              Results main heading
              <textarea
                rows={2}
                value={content.resultsHeading}
                onChange={(event) =>
                  updateField("resultsHeading", event.target.value)
                }
              />
            </label>

            <label>
              Results description / disclaimer
              <textarea
                rows={4}
                value={content.resultsDisclaimer}
                onChange={(event) =>
                  updateField("resultsDisclaimer", event.target.value)
                }
              />
            </label>

            <label>
              Thinking skills heading
              <input
                value={content.resultsSkillsHeading}
                onChange={(event) =>
                  updateField("resultsSkillsHeading", event.target.value)
                }
              />
            </label>

            <label>
              Thinking skills (one per line)
              <textarea
                rows={4}
                value={content.resultsSkills.join("\n")}
                onChange={(event) =>
                  setContent((previous) => ({
                    ...previous,
                    resultsSkills: event.target.value
                      .split("\n")
                      .map((skill) => skill.trim())
                      .filter(Boolean),
                  }))
                }
              />
            </label>
          </div>

          <button
            type="submit"
            className={styles.primaryButton}
            style={{ marginTop: "28px" }}
          >
            Save Draft
          </button>
        </form>

        <form action={publishPageDraft} style={{ marginTop: "14px" }}>
          <input type="hidden" name="pageKey" value={pageKey} />

          <button
            type="submit"
            className={styles.primaryButton}
            style={{ background: "#16775a", color: "#ffffff" }}
          >
            Publish Current Saved Draft
          </button>
        </form>
      </div>

      <div className={styles.accountForm}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h3>Home Page Content Preview</h3>
            <p>Preview your current draft or published content.</p>
          </div>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => setShowPublished(!showPublished)}
          >
            {showPublished
              ? "Preview Draft"
              : "View Published Content"}
          </button>
        </div>

        <div
          style={{
            background: "#f5f3ec",
            color: "#1d1c18",
            border: "1px solid rgba(29,28,24,.16)",
            borderRadius: "16px",
            padding: "28px",
            marginTop: "20px",
          }}
        >
          <p>
            <strong>Portrait:</strong> {previewContent.portraitImage}
          </p>
          <p>
            <strong>Founder button:</strong>{" "}
            {previewContent.founderButtonText}
          </p>
          <p>
            <strong>About button:</strong>{" "}
            {previewContent.aboutButtonText}
          </p>

          <hr />

          <p>{previewContent.challengeEyebrow}</p>
          <h2>{previewContent.challengeHeading}</h2>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
            {previewContent.challengeDescription}
          </p>

          <hr />

          <h3>Questions ({previewContent.questions.length})</h3>

          {previewContent.questions.map((question, index) => (
            <div key={index} style={{ marginTop: "18px" }}>
              <strong>
                {question.label}: {question.title}
              </strong>
              <p>{question.question}</p>
              <ul>
                {question.options.map((option, optionIndex) => (
                  <li key={optionIndex}>
                    {option}
                    {option === question.answer
                      ? " ✓ Correct answer"
                      : ""}
                  </li>
                ))}
              </ul>
              <p>
                <strong>Explanation:</strong> {question.explanation}
              </p>
              <p>
                <strong>Skill:</strong> {question.skill}
              </p>
            </div>
          ))}

          <hr />

          <p>{previewContent.resultsEyebrow}</p>
          <h2>{previewContent.resultsHeading}</h2>
          <p>{previewContent.resultsDisclaimer}</p>
          <h3>{previewContent.resultsSkillsHeading}</h3>
          <ul>
            {previewContent.resultsSkills.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>
        </div>

        <p style={{ marginTop: "14px", fontSize: "13px" }}>
          {showPublished
            ? "Showing the currently published content."
            : "Showing your current draft. Unsaved changes are visible here."}
        </p>

        {!isPublished && (
          <p style={{ marginTop: "8px" }}>
            This page has not been published yet.
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   ABOUT PAGE EDITOR
------------------------------------------------------- */

function AboutEditor({
  pageKey,
  initialDraft,
  initialPublished,
  isPublished,
}: Props) {
  const [content, setContent] = useState<AboutPageContent>(
    () => createAboutContent(initialDraft)
  );

  const [showPublished, setShowPublished] = useState(false);

  const publishedContent = createAboutContent(initialPublished);

  const previewContent = showPublished
    ? publishedContent
    : content;

  function updateField(
    field: keyof AboutPageContent,
    value: string | string[]
  ) {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateDimension(
    index: number,
    field: keyof AboutDimension,
    value: string
  ) {
    setContent((previous) => ({
      ...previous,
      dimensions: previous.dimensions.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  }

  function addDimension() {
    setContent((previous) => ({
      ...previous,
      dimensions: [
        ...previous.dimensions,
        {
          number: String(previous.dimensions.length + 1).padStart(
            2,
            "0"
          ),
          title: "New Dimension",
          description: "Add your description here.",
        },
      ],
    }));
  }

  function deleteDimension(index: number) {
    setContent((previous) => ({
      ...previous,
      dimensions: previous.dimensions.filter(
        (_, i) => i !== index
      ),
    }));
  }

  function moveDimension(index: number, direction: -1 | 1) {
    setContent((previous) => {
      const next = [...previous.dimensions];
      const target = index + direction;

      if (target < 0 || target >= next.length) {
        return previous;
      }

      [next[index], next[target]] = [
        next[target],
        next[index],
      ];

      return {
        ...previous,
        dimensions: next,
      };
    });
  }

  const serializedContent = JSON.stringify(content);

  return (
    <div>
      <div className={styles.accountForm}>
        <h3>About Page Editor</h3>
        <p>
          Edit the content of your About page. Existing design and
          styling will remain unchanged.
        </p>

        <form action={savePageDraft}>
          <input type="hidden" name="pageKey" value={pageKey} />
          <input
            type="hidden"
            name="content"
            value={serializedContent}
          />

          <div
            style={{
              display: "grid",
              gap: "20px",
              marginTop: "24px",
            }}
          >
            <h3>1. Hero section</h3>

            <label>
              Eyebrow
              <input
                value={content.heroEyebrow}
                onChange={(e) =>
                  updateField("heroEyebrow", e.target.value)
                }
              />
            </label>

            <label>
              Main heading
              <input
                value={content.heroHeading}
                onChange={(e) =>
                  updateField("heroHeading", e.target.value)
                }
              />
            </label>

            <label>
              Highlighted heading
              <input
                value={content.heroHighlight}
                onChange={(e) =>
                  updateField("heroHighlight", e.target.value)
                }
              />
            </label>

            <label>
              Ending heading
              <input
                value={content.heroEnding}
                onChange={(e) =>
                  updateField("heroEnding", e.target.value)
                }
              />
            </label>

            <label>
              Description
              <textarea
                rows={3}
                value={content.heroDescription}
                onChange={(e) =>
                  updateField("heroDescription", e.target.value)
                }
              />
            </label>

            <label>
              Explore button text
              <input
                value={content.exploreButtonText}
                onChange={(e) =>
                  updateField("exploreButtonText", e.target.value)
                }
              />
            </label>

            <label>
              Explore button URL
              <input
                value={content.exploreButtonUrl}
                onChange={(e) =>
                  updateField("exploreButtonUrl", e.target.value)
                }
              />
            </label>

            <label>
              Founder button text
              <input
                value={content.founderButtonText}
                onChange={(e) =>
                  updateField("founderButtonText", e.target.value)
                }
              />
            </label>

            <label>
              Founder button URL
              <input
                value={content.founderButtonUrl}
                onChange={(e) =>
                  updateField("founderButtonUrl", e.target.value)
                }
              />
            </label>

            <hr />

            <h3>2. Marquee text</h3>

            <label>
              Words (one per line)
              <textarea
                rows={4}
                value={content.marqueeWords.join("\n")}
                onChange={(e) =>
                  updateField(
                    "marqueeWords",
                    e.target.value
                      .split("\n")
                      .map((word) => word.trim())
                      .filter(Boolean)
                  )
                }
              />
            </label>

            <hr />

            <h3>3. Philosophy section</h3>

            <label>
              Section eyebrow
              <input
                value={content.philosophyKicker}
                onChange={(e) =>
                  updateField("philosophyKicker", e.target.value)
                }
              />
            </label>

            <label>
              Main heading
              <input
                value={content.philosophyHeading}
                onChange={(e) =>
                  updateField("philosophyHeading", e.target.value)
                }
              />
            </label>

            <label>
              Highlighted heading
              <input
                value={content.philosophyHighlight}
                onChange={(e) =>
                  updateField(
                    "philosophyHighlight",
                    e.target.value
                  )
                }
              />
            </label>

            <label>
              Lead paragraph
              <textarea
                rows={4}
                value={content.philosophyLead}
                onChange={(e) =>
                  updateField("philosophyLead", e.target.value)
                }
              />
            </label>

            <label>
              Additional paragraphs (one per line)
              <textarea
                rows={5}
                value={content.philosophyParagraphs.join("\n")}
                onChange={(e) =>
                  updateField(
                    "philosophyParagraphs",
                    e.target.value
                      .split("\n")
                      .map((p) => p.trim())
                      .filter(Boolean)
                  )
                }
              />
            </label>

            <hr />

            <h3>4. Our approach</h3>

            <label>
              Section eyebrow
              <input
                value={content.approachKicker}
                onChange={(e) =>
                  updateField("approachKicker", e.target.value)
                }
              />
            </label>

            <label>
              Section heading
              <textarea
                rows={2}
                value={content.approachHeading}
                onChange={(e) =>
                  updateField("approachHeading", e.target.value)
                }
              />
            </label>

            <p>
              Edit, add, delete or reorder the approach cards.
            </p>

            {content.dimensions.map((dimension, index) => (
              <div
                key={index}
                style={{
                  border: "1px solid #dedbd2",
                  borderRadius: "14px",
                  padding: "20px",
                  display: "grid",
                  gap: "14px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <h4>Dimension {index + 1}</h4>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      disabled={index === 0}
                      onClick={() =>
                        moveDimension(index, -1)
                      }
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      className={styles.secondaryButton}
                      disabled={
                        index === content.dimensions.length - 1
                      }
                      onClick={() =>
                        moveDimension(index, 1)
                      }
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      className={styles.dangerButton}
                      onClick={() =>
                        deleteDimension(index)
                      }
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <label>
                  Number
                  <input
                    value={dimension.number}
                    onChange={(e) =>
                      updateDimension(
                        index,
                        "number",
                        e.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Title
                  <input
                    value={dimension.title}
                    onChange={(e) =>
                      updateDimension(
                        index,
                        "title",
                        e.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Description
                  <textarea
                    rows={3}
                    value={dimension.description}
                    onChange={(e) =>
                      updateDimension(
                        index,
                        "description",
                        e.target.value
                      )
                    }
                  />
                </label>
              </div>
            ))}

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={addDimension}
            >
              + Add Dimension
            </button>
          </div>

          <button
            type="submit"
            className={styles.primaryButton}
            style={{ marginTop: "28px" }}
          >
            Save Draft
          </button>
        </form>

        <form action={publishPageDraft} style={{ marginTop: "14px" }}>
          <input type="hidden" name="pageKey" value={pageKey} />

          <button
            type="submit"
            className={styles.primaryButton}
            style={{
              background: "#16775a",
              color: "#ffffff",
            }}
          >
            Publish Current Saved Draft
          </button>
        </form>
      </div>

      <div className={styles.accountForm}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h3>About Page Content Preview</h3>
            <p>Preview your draft or published content.</p>
          </div>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              setShowPublished(!showPublished)
            }
          >
            {showPublished
              ? "Preview Draft"
              : "View Published Content"}
          </button>
        </div>

        <div
          style={{
            background: "#f5f3ec",
            color: "#1d1c18",
            border: "1px solid rgba(29,28,24,.16)",
            borderRadius: "16px",
            padding: "28px",
            marginTop: "20px",
          }}
        >
          <p>{previewContent.heroEyebrow}</p>

          <h2>
            {previewContent.heroHeading}{" "}
            <em>{previewContent.heroHighlight}</em>{" "}
            {previewContent.heroEnding}
          </h2>

          <p>{previewContent.heroDescription}</p>

          <p>
            <strong>{previewContent.exploreButtonText}</strong>
            {" · "}
            {previewContent.exploreButtonUrl}
          </p>

          <p>
            <strong>{previewContent.founderButtonText}</strong>
            {" · "}
            {previewContent.founderButtonUrl}
          </p>

          <hr />

          <p>{previewContent.marqueeWords.join(" ✦ ")}</p>

          <hr />

          <p>{previewContent.philosophyKicker}</p>

          <h2>
            {previewContent.philosophyHeading}{" "}
            <em>{previewContent.philosophyHighlight}</em>
          </h2>

          <p>{previewContent.philosophyLead}</p>

          {previewContent.philosophyParagraphs.map(
            (paragraph, index) => (
              <p key={index}>{paragraph}</p>
            )
          )}

          <hr />

          <p>{previewContent.approachKicker}</p>
          <h2>{previewContent.approachHeading}</h2>

          {previewContent.dimensions.map(
            (dimension, index) => (
              <div
                key={index}
                style={{ marginTop: "18px" }}
              >
                <strong>
                  {dimension.number} — {dimension.title}
                </strong>
                <p>{dimension.description}</p>
              </div>
            )
          )}
        </div>

        <p style={{ marginTop: "14px", fontSize: "13px" }}>
          {showPublished
            ? "Showing published content."
            : "Showing current draft, including unsaved changes."}
        </p>

        {!isPublished && (
          <p>This page has not been published yet.</p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   GENERIC EDITOR FOR OTHER PAGES
------------------------------------------------------- */

function GenericEditor({
  pageKey,
  pageTitle,
  initialDraft,
  initialPublished,
  isPublished,
}: Props) {
  const [content, setContent] = useState<EditorContent>(
    () => createContent(initialDraft)
  );

  const [showPublished, setShowPublished] = useState(false);

  const publishedContent = createContent(initialPublished);

  function updateField(
    field: keyof EditorContent,
    value: string
  ) {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  const previewContent = showPublished
    ? publishedContent
    : content;

  const serializedContent = JSON.stringify(content);

  return (
    <div>
      <div className={styles.accountForm}>
        <h3>Page content editor</h3>

        <p>
          Edit the main content of your {pageTitle} page.
          Your changes are saved as a draft until you publish them.
        </p>

        <form action={savePageDraft}>
          <input type="hidden" name="pageKey" value={pageKey} />
          <input
            type="hidden"
            name="content"
            value={serializedContent}
          />

          <div
            style={{
              display: "grid",
              gap: "18px",
              marginTop: "20px",
            }}
          >
            <label>
              Eyebrow text
              <input
                value={content.eyebrow}
                onChange={(event) =>
                  updateField("eyebrow", event.target.value)
                }
              />
            </label>

            <label>
              Main heading
              <input
                value={content.heading}
                onChange={(event) =>
                  updateField("heading", event.target.value)
                }
              />
            </label>

            <label>
              Subheading
              <input
                value={content.subheading}
                onChange={(event) =>
                  updateField("subheading", event.target.value)
                }
              />
            </label>

            <label>
              Description
              <textarea
                value={content.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                rows={5}
              />
            </label>

            <label>
              Button text
              <input
                value={content.buttonText}
                onChange={(event) =>
                  updateField("buttonText", event.target.value)
                }
              />
            </label>

            <label>
              Button URL
              <input
                value={content.buttonUrl}
                onChange={(event) =>
                  updateField("buttonUrl", event.target.value)
                }
              />
            </label>
          </div>

          <button
            type="submit"
            className={styles.primaryButton}
            style={{ marginTop: "24px" }}
          >
            Save Draft
          </button>
        </form>

        <form action={publishPageDraft} style={{ marginTop: "14px" }}>
          <input type="hidden" name="pageKey" value={pageKey} />

          <button
            type="submit"
            className={styles.primaryButton}
            style={{
              background: "#16775a",
              color: "#ffffff",
            }}
          >
            Publish Current Saved Draft
          </button>
        </form>
      </div>

      <div className={styles.accountForm}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h3>Live content preview</h3>
            <p>Preview your changes before publishing.</p>
          </div>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              setShowPublished(!showPublished)
            }
          >
            {showPublished
              ? "Preview Draft"
              : "View Published Content"}
          </button>
        </div>

        <div
          style={{
            background: "#f5f3ec",
            color: "#1d1c18",
            border: "1px solid rgba(29,28,24,.16)",
            borderRadius: "16px",
            padding: "32px",
            marginTop: "20px",
            minHeight: "260px",
          }}
        >
          <p
            style={{
              textTransform: "uppercase",
              letterSpacing: "2px",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            {previewContent.eyebrow || pageTitle}
          </p>

          <h2
            style={{
              fontSize: "clamp(28px, 5vw, 44px)",
              lineHeight: 1.15,
              margin: "16px 0",
            }}
          >
            {previewContent.heading || "Your page heading"}
          </h2>

          {previewContent.subheading && (
            <h3>{previewContent.subheading}</h3>
          )}

          <p
            style={{
              lineHeight: 1.8,
              whiteSpace: "pre-wrap",
              marginTop: "16px",
            }}
          >
            {previewContent.description ||
              "Your page description will appear here."}
          </p>

          {previewContent.buttonText && (
            <div style={{ marginTop: "24px" }}>
              <span
                style={{
                  display: "inline-block",
                  background: "#ffd25d",
                  border: "1px solid #1d1c18",
                  borderRadius: "30px",
                  padding: "12px 22px",
                  fontWeight: 700,
                }}
              >
                {previewContent.buttonText}
              </span>
            </div>
          )}
        </div>

        <p style={{ marginTop: "14px", fontSize: "13px" }}>
          {showPublished
            ? "Showing the currently published content."
            : "Showing your current draft. Unsaved changes are visible here."}
        </p>

        {!isPublished && (
          <p style={{ marginTop: "8px" }}>
            This page has not been published yet.
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   FOUNDER, CONTACT, PRICING AND TESTIMONIALS EDITORS
------------------------------------------------------- */

function mergeDefault<T extends Record<string, unknown>>(
  fallback: T,
  content: Record<string, unknown>
): T {
  return { ...fallback, ...content } as T;
}

function RemainingPagesEditor({
  pageKey,
  pageTitle,
  initialDraft,
  initialPublished,
  isPublished,
}: Props) {
  const [base, setBase] = useState<Record<string, unknown>>(() => {
    const defaults =
      pageKey === "founder" ? DEFAULT_FOUNDER_CONTENT :
      pageKey === "contact" ? DEFAULT_CONTACT_CONTENT :
      pageKey === "pricing" ? DEFAULT_PRICING_CONTENT :
      DEFAULT_TESTIMONIALS_CONTENT;
    return mergeDefault(defaults as unknown as Record<string, unknown>, initialDraft);
  });
  const [showPublished, setShowPublished] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const setField = (field: string, value: unknown) => {
    setDirty(true);
    setBase((previous) => ({ ...previous, [field]: value }));
  };

  const moveItem = (field: string, index: number, direction: -1 | 1) => {
    setBase((previous) => {
      const items = Array.isArray(previous[field]) ? [...previous[field]] : [];
      const target = index + direction;
      if (target < 0 || target >= items.length) return previous;
      [items[index], items[target]] = [items[target], items[index]];
      setDirty(true);
      return { ...previous, [field]: items };
    });
  };

  const serializedContent = JSON.stringify(base);
  const publishedDefaults =
    pageKey === "founder" ? DEFAULT_FOUNDER_CONTENT :
    pageKey === "contact" ? DEFAULT_CONTACT_CONTENT :
    pageKey === "pricing" ? DEFAULT_PRICING_CONTENT :
    DEFAULT_TESTIMONIALS_CONTENT;
  const publishedContent = mergeDefault(
    publishedDefaults as unknown as Record<string, unknown>,
    initialPublished
  );
  const preview = showPublished ? publishedContent : base;

  const input = (field: string, label: string, value: unknown, rows?: number) => (
    <label>
      {label}
      {rows ? (
        <textarea rows={rows} value={typeof value === "string" ? value : ""} onChange={(event) => setField(field, event.target.value)} />
      ) : (
        <input value={typeof value === "string" ? value : ""} onChange={(event) => setField(field, event.target.value)} />
      )}
    </label>
  );

  return (
    <div>
      <div className={styles.accountForm}>
        <h3>{pageTitle} Page Editor</h3>
        <p>Edit this page, save a draft, and publish when ready. Saving a draft does not change the public page.</p>
        <form action={savePageDraft} onSubmit={() => setDirty(false)}>
          <input type="hidden" name="pageKey" value={pageKey} />
          <input type="hidden" name="content" value={serializedContent} />
          <div style={{ display: "grid", gap: "18px", marginTop: "20px" }}>
            {pageKey === "founder" && <FounderFields content={base} setField={setField} setArrayField={setField} moveItem={moveItem} />}
            {pageKey === "contact" && <ContactFields content={base} setField={setField} />}
            {pageKey === "pricing" && <PricingFields content={base} setField={setField} moveItem={moveItem} />}
            {pageKey === "testimonials" && <TestimonialsFields content={base} setField={setField} moveItem={moveItem} />}
          </div>
          <button type="submit" className={styles.primaryButton} style={{ marginTop: "24px" }}>Save Draft</button>
        </form>
        <form action={publishPageDraft} style={{ marginTop: "14px" }}>
          <input type="hidden" name="pageKey" value={pageKey} />
          <button type="submit" className={styles.primaryButton} style={{ background: "#16775a", color: "#fff" }}>Publish Current Saved Draft</button>
        </form>
      </div>

      <div className={styles.accountForm}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div><h3>Live content preview</h3><p>Preview draft or published content.</p></div>
          <button type="button" className={styles.secondaryButton} onClick={() => setShowPublished(!showPublished)}>
            {showPublished ? "Preview Draft" : "Preview Published"}
          </button>
        </div>
        <pre style={{ background: "#f5f3ec", color: "#1d1c18", borderRadius: "16px", padding: "24px", marginTop: "20px", maxHeight: "420px", overflow: "auto", whiteSpace: "pre-wrap" }}>
          {JSON.stringify(preview, null, 2)}
        </pre>
        <p style={{ marginTop: "14px", fontSize: "13px" }}>{showPublished ? "Showing published content." : "Showing current draft, including unsaved changes."}</p>
        {!isPublished && <p>This page has not been published yet.</p>}
      </div>
    </div>
  );
}

type FieldsProps = {
  content: Record<string, unknown>;
  setField: (field: string, value: unknown) => void;
};

function Field({ label, value, onChange, rows }: { label: string; value: unknown; onChange: (value: string) => void; rows?: number }) {
  return (
    <label>
      {label}
      {rows ? <textarea rows={rows} value={typeof value === "string" ? value : ""} onChange={(event) => onChange(event.target.value)} /> :
        <input value={typeof value === "string" ? value : ""} onChange={(event) => onChange(event.target.value)} />}
    </label>
  );
}

function FounderFields({ content, setField, setArrayField, moveItem }: FieldsProps & { setArrayField: (field: string, value: unknown) => void; moveItem: (field: string, index: number, direction: -1 | 1) => void }) {
  const principles = Array.isArray(content.principles) ? content.principles as Record<string, unknown>[] : [];
  const paragraphs = Array.isArray(content.biographyParagraphs) ? content.biographyParagraphs as string[] : [];
  const updatePrinciple = (index: number, field: string, value: string) => {
    setArrayField("principles", principles.map((item, i) => i === index ? { ...item, [field]: value } : item));
  };
  return (
    <>
      <h3>1. Hero and profile</h3>
      <Field label="Hero kicker" value={content.heroKicker} onChange={(value) => setField("heroKicker", value)} />
      <Field label="Hero title" value={content.heroTitle} onChange={(value) => setField("heroTitle", value)} />
      <Field label="Hero text" value={content.heroText} onChange={(value) => setField("heroText", value)} rows={3} />
      <Field label="Profile image URL" value={content.profileImage} onChange={(value) => setField("profileImage", value)} />
      <Field label="Profile image alt text" value={content.profileAlt} onChange={(value) => setField("profileAlt", value)} />
      <Field label="Portrait tag" value={content.portraitTag} onChange={(value) => setField("portraitTag", value)} />
      <h3>2. Biography</h3>
      <Field label="Biography kicker" value={content.biographyKicker} onChange={(value) => setField("biographyKicker", value)} />
      <Field label="Biography heading" value={content.biographyHeading} onChange={(value) => setField("biographyHeading", value)} />
      {paragraphs.map((paragraph, index) => (
        <Field key={index} label={`Biography paragraph ${index + 1}`} value={paragraph} rows={5} onChange={(value) => setArrayField("biographyParagraphs", paragraphs.map((item, i) => i === index ? value : item))} />
      ))}
      <button type="button" className={styles.addButton} onClick={() => setArrayField("biographyParagraphs", [...paragraphs, ""])}>Add biography paragraph</button>
      <Field label="Highlight label" value={content.highlightLabel} onChange={(value) => setField("highlightLabel", value)} />
      <Field label="Highlighted statement" value={content.highlightText} onChange={(value) => setField("highlightText", value)} rows={4} />
      <h3>3. Principles</h3>
      <Field label="Principles kicker" value={content.principlesKicker} onChange={(value) => setField("principlesKicker", value)} />
      <Field label="Principles heading" value={content.principlesHeading} onChange={(value) => setField("principlesHeading", value)} />
      {principles.map((principle, index) => (
        <div key={index} className={styles.accountForm}>
          <Field label="Number" value={principle.number} onChange={(value) => updatePrinciple(index, "number", value)} />
          <Field label="Title" value={principle.title} onChange={(value) => updatePrinciple(index, "title", value)} />
          <Field label="Description" value={principle.description} onChange={(value) => updatePrinciple(index, "description", value)} rows={3} />
          <button type="button" className={styles.moveButton} onClick={() => moveItem("principles", index, -1)}>Move up</button>{" "}
          <button type="button" className={styles.moveButton} onClick={() => moveItem("principles", index, 1)}>Move down</button>{" "}
          <button type="button" className={styles.dangerButton} onClick={() => setArrayField("principles", principles.filter((_, i) => i !== index))}>Delete</button>
        </div>
      ))}
      <button type="button" className={styles.addButton} onClick={() => setArrayField("principles", [...principles, { number: String(principles.length + 1).padStart(2, "0"), title: "", description: "" }])}>Add principle</button>
      <h3>4. Closing call to action</h3>
      <Field label="CTA kicker" value={content.ctaKicker} onChange={(value) => setField("ctaKicker", value)} />
      <Field label="CTA heading" value={content.ctaHeading} onChange={(value) => setField("ctaHeading", value)} />
    </>
  );
}

function ContactFields({ content, setField }: FieldsProps) {
  const fieldLabels = content.fieldLabels && typeof content.fieldLabels === "object" ? content.fieldLabels as Record<string, string> : {};
  const setLabel = (field: string, value: string) => setField("fieldLabels", { ...fieldLabels, [field]: value });
  return (
    <>
      <h3>1. Hero</h3>
      <Field label="Hero kicker" value={content.heroKicker} onChange={(value) => setField("heroKicker", value)} />
      <Field label="Hero heading" value={content.heroTitle} onChange={(value) => setField("heroTitle", value)} />
      <Field label="Hero text" value={content.heroText} onChange={(value) => setField("heroText", value)} rows={3} />
      <Field label="Hero button text" value={content.heroCtaText} onChange={(value) => setField("heroCtaText", value)} />
      <Field label="Hero button destination" value={content.heroCtaUrl} onChange={(value) => setField("heroCtaUrl", value)} />
      <h3>2. Contact and form</h3>
      <Field label="Form section kicker" value={content.formKicker} onChange={(value) => setField("formKicker", value)} />
      <Field label="Form heading" value={content.formHeading} onChange={(value) => setField("formHeading", value)} />
      <Field label="Form description" value={content.formDescription} onChange={(value) => setField("formDescription", value)} rows={3} />
      <Field label="Phone number" value={content.phone} onChange={(value) => setField("phone", value)} />
      <Field label="Email address" value={content.email} onChange={(value) => setField("email", value)} />
      <Field label="WhatsApp contact" value={content.whatsapp} onChange={(value) => setField("whatsapp", value)} />
      <Field label="Address" value={content.address} onChange={(value) => setField("address", value)} rows={3} />
      <Field label="Full name field label" value={fieldLabels.fullName} onChange={(value) => setLabel("fullName", value)} />
      <Field label="Email field label" value={fieldLabels.email} onChange={(value) => setLabel("email", value)} />
      <Field label="Phone field label" value={fieldLabels.phone} onChange={(value) => setLabel("phone", value)} />
      <Field label="Message field label" value={fieldLabels.message} onChange={(value) => setLabel("message", value)} />
      <Field label="Submit button text" value={content.submitLabel} onChange={(value) => setField("submitLabel", value)} />
      <Field label="Success message" value={content.successMessage} onChange={(value) => setField("successMessage", value)} />
      <h3>3. Location</h3>
      <Field label="Location kicker" value={content.locationKicker} onChange={(value) => setField("locationKicker", value)} />
      <Field label="Location heading" value={content.locationHeading} onChange={(value) => setField("locationHeading", value)} />
      <Field label="Maps button text" value={content.contactButtonText} onChange={(value) => setField("contactButtonText", value)} />
      <Field label="Maps button destination" value={content.contactButtonUrl} onChange={(value) => setField("contactButtonUrl", value)} />
      <Field label="Map embed URL" value={content.mapUrl} onChange={(value) => setField("mapUrl", value)} />
    </>
  );
}

function PricingFields({ content, setField, moveItem }: FieldsProps & { moveItem: (field: string, index: number, direction: -1 | 1) => void }) {
  const steps = Array.isArray(content.steps) ? content.steps as Record<string, unknown>[] : [];
  const faqs = Array.isArray(content.faqs) ? content.faqs as Record<string, unknown>[] : [];
  const packagePresentations = Array.isArray(content.packagePresentations) ? content.packagePresentations as Record<string, unknown>[] : [];
  const updateArrayItem = (field: string, items: Record<string, unknown>[], index: number, itemField: string, value: string) =>
    setField(field, items.map((item, i) => i === index ? { ...item, [itemField]: value } : item));
  return (
    <>
      <h3>1. Page content</h3>
      <Field label="Hero kicker" value={content.heroKicker} onChange={(value) => setField("heroKicker", value)} />
      <Field label="Hero heading" value={content.heroHeading} onChange={(value) => setField("heroHeading", value)} />
      <Field label="Hero text" value={content.heroText} onChange={(value) => setField("heroText", value)} rows={3} />
      <Field label="Packages section kicker" value={content.packagesKicker} onChange={(value) => setField("packagesKicker", value)} />
      <Field label="Packages section heading" value={content.packagesHeading} onChange={(value) => setField("packagesHeading", value)} />
      <p>Package prices, IDs, checkout links and payment calculations remain sourced from the existing packages database table. Presentation overrides may be added in draft JSON without changing transactional fields.</p>
      {packagePresentations.map((presentation, index) => (
        <div key={String(presentation.id || index)} className={styles.accountForm}>
          <Field label="Package ID (must match packages database)" value={presentation.id} onChange={(value) => updateArrayItem("packagePresentations", packagePresentations, index, "id", value)} />
          <Field label="Presentation name" value={presentation.name} onChange={(value) => updateArrayItem("packagePresentations", packagePresentations, index, "name", value)} />
          <Field label="Presentation description" value={presentation.description} onChange={(value) => updateArrayItem("packagePresentations", packagePresentations, index, "description", value)} rows={3} />
          <Field label="Presentation features (one per line)" value={Array.isArray(presentation.features) ? presentation.features.join("\n") : ""} onChange={(value) => setField("packagePresentations", packagePresentations.map((item, i) => i === index ? { ...item, features: value.split("\n").filter(Boolean) } : item))} rows={5} />
          <Field label="CTA label" value={presentation.ctaLabel} onChange={(value) => updateArrayItem("packagePresentations", packagePresentations, index, "ctaLabel", value)} />
          <label><input type="checkbox" checked={presentation.visible !== false} onChange={(event) => setField("packagePresentations", packagePresentations.map((item, i) => i === index ? { ...item, visible: event.target.checked } : item))} /> Visible</label>
          <button type="button" className={styles.moveButton} onClick={() => moveItem("packagePresentations", index, -1)}>Move up</button>{" "}
          <button type="button" className={styles.moveButton} onClick={() => moveItem("packagePresentations", index, 1)}>Move down</button>{" "}
          <button type="button" className={styles.dangerButton} onClick={() => setField("packagePresentations", packagePresentations.filter((_, i) => i !== index))}>Delete</button>
        </div>
      ))}
      <button type="button" className={styles.addButton} onClick={() => setField("packagePresentations", [...packagePresentations, { id: "", name: "", description: "", features: [], ctaLabel: "", visible: true, displayOrder: packagePresentations.length }])}>Add package presentation override</button>
      <h3>2. How it works</h3>
      <Field label="Section kicker" value={content.howKicker} onChange={(value) => setField("howKicker", value)} />
      <Field label="Section heading" value={content.howHeading} onChange={(value) => setField("howHeading", value)} />
      <Field label="Supporting text" value={content.howText} onChange={(value) => setField("howText", value)} />
      {steps.map((step, index) => (
        <div key={index} className={styles.accountForm}>
          <Field label="Number" value={step.number} onChange={(value) => updateArrayItem("steps", steps, index, "number", value)} />
          <Field label="Title" value={step.title} onChange={(value) => updateArrayItem("steps", steps, index, "title", value)} />
          <Field label="Description" value={step.description} onChange={(value) => updateArrayItem("steps", steps, index, "description", value)} rows={3} />
          <button type="button" className={styles.moveButton} onClick={() => moveItem("steps", index, -1)}>Move up</button>{" "}
          <button type="button" className={styles.moveButton} onClick={() => moveItem("steps", index, 1)}>Move down</button>{" "}
          <button type="button" className={styles.dangerButton} onClick={() => setField("steps", steps.filter((_, i) => i !== index))}>Delete</button>
        </div>
      ))}
      <button type="button" className={styles.addButton} onClick={() => setField("steps", [...steps, { number: String(steps.length + 1).padStart(2, "0"), title: "", description: "" }])}>Add step</button>
      <h3>3. FAQs</h3>
      <Field label="FAQ kicker" value={content.faqKicker} onChange={(value) => setField("faqKicker", value)} />
      <Field label="FAQ heading" value={content.faqHeading} onChange={(value) => setField("faqHeading", value)} />
      {faqs.map((faq, index) => (
        <div key={index} className={styles.accountForm}>
          <Field label="Question" value={faq.question} onChange={(value) => updateArrayItem("faqs", faqs, index, "question", value)} />
          <Field label="Answer" value={faq.answer} onChange={(value) => updateArrayItem("faqs", faqs, index, "answer", value)} rows={4} />
          <button type="button" className={styles.moveButton} onClick={() => moveItem("faqs", index, -1)}>Move up</button>{" "}
          <button type="button" className={styles.moveButton} onClick={() => moveItem("faqs", index, 1)}>Move down</button>{" "}
          <button type="button" className={styles.dangerButton} onClick={() => setField("faqs", faqs.filter((_, i) => i !== index))}>Delete</button>
        </div>
      ))}
      <button type="button" className={styles.addButton} onClick={() => setField("faqs", [...faqs, { question: "", answer: "" }])}>Add FAQ</button>
      <h3>4. CTA</h3>
      <Field label="CTA kicker" value={content.ctaKicker} onChange={(value) => setField("ctaKicker", value)} />
      <Field label="CTA heading" value={content.ctaHeading} onChange={(value) => setField("ctaHeading", value)} />
      <Field label="CTA text" value={content.ctaText} onChange={(value) => setField("ctaText", value)} rows={3} />
      <Field label="CTA label" value={content.ctaLabel} onChange={(value) => setField("ctaLabel", value)} />
      <Field label="CTA destination" value={content.ctaUrl} onChange={(value) => setField("ctaUrl", value)} />
    </>
  );
}

function TestimonialsFields({ content, setField, moveItem }: FieldsProps & { moveItem: (field: string, index: number, direction: -1 | 1) => void }) {
  const testimonials = Array.isArray(content.testimonials) ? content.testimonials as Record<string, unknown>[] : [];
  const update = (index: number, field: string, value: unknown) => setField("testimonials", testimonials.map((item, i) => i === index ? { ...item, [field]: value } : item));
  return (
    <>
      <h3>1. Page content</h3>
      <Field label="Hero kicker" value={content.heroKicker} onChange={(value) => setField("heroKicker", value)} />
      <Field label="Hero heading" value={content.heroHeading} onChange={(value) => setField("heroHeading", value)} />
      <Field label="Hero text" value={content.heroText} onChange={(value) => setField("heroText", value)} rows={3} />
      <Field label="Section kicker" value={content.sectionKicker} onChange={(value) => setField("sectionKicker", value)} />
      <Field label="Section heading" value={content.sectionHeading} onChange={(value) => setField("sectionHeading", value)} />
      <Field label="Google reviews label" value={content.googleReviewsLabel} onChange={(value) => setField("googleReviewsLabel", value)} />
      <Field label="Google reviews URL" value={content.googleReviewsUrl} onChange={(value) => setField("googleReviewsUrl", value)} />
      <h3>2. Testimonials</h3>
      {testimonials.map((testimonial, index) => (
        <div key={index} className={styles.accountForm}>
          <Field label="Person name" value={testimonial.name} onChange={(value) => update(index, "name", value)} />
          <Field label="Designation / relationship / time" value={testimonial.time} onChange={(value) => update(index, "time", value)} />
          <Field label="Testimonial text" value={testimonial.quote} onChange={(value) => update(index, "quote", value)} rows={6} />
          <Field label="Photograph URL" value={testimonial.image} onChange={(value) => update(index, "image", value)} />
          <Field label="Photograph alt text" value={testimonial.imageAlt} onChange={(value) => update(index, "imageAlt", value)} />
          <label><input type="checkbox" checked={testimonial.visible !== false} onChange={(event) => update(index, "visible", event.target.checked)} /> Visible</label>
          <button type="button" className={styles.moveButton} onClick={() => moveItem("testimonials", index, -1)}>Move up</button>{" "}
          <button type="button" className={styles.moveButton} onClick={() => moveItem("testimonials", index, 1)}>Move down</button>{" "}
          <button type="button" className={styles.dangerButton} onClick={() => setField("testimonials", testimonials.filter((_, i) => i !== index))}>Delete</button>
        </div>
      ))}
      <button type="button" className={styles.addButton} onClick={() => setField("testimonials", [...testimonials, { name: "", time: "", quote: "", image: "", imageAlt: "", visible: true, displayOrder: testimonials.length }])}>Add testimonial</button>
    </>
  );
}
