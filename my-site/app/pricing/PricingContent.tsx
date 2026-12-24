
"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "./page.module.css";
import { DEFAULT_PRICING_CONTENT, type PricingPageContent } from "@/lib/website-content";

type Package = {
  id: string;
  name: string;
  description: string;
  original_price: number;
  discount_percentage: number;
  final_price: number;
  features: string[];
  is_popular: boolean;
  display_order: number;
};

type PricingContentProps = {
  packages: Package[];
  content: PricingPageContent;
};

export default function PricingContent({
  packages,
  content,
}: PricingContentProps) {
  useEffect(() => {
    const elements = document.querySelectorAll(`.${styles.reveal}`);

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.14 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <main className={styles.pricingPage}>
      <header className={styles.hero}>
        <div className={styles.heroShapes} aria-hidden="true">
          <span className={styles.heroShapeOne}>✦</span>
          <span className={styles.heroShapeTwo} />
          <span className={styles.heroShapeThree}>✦</span>
        </div>
        <div className={`wrap ${styles.heroInner}`}>
          <p className={`${styles.kicker} ${styles.heroKicker}`}>{content.heroKicker}</p>

          <h1 className={styles.heroHeading}>{content.heroHeading}</h1>

          <p className={styles.heroText}>{content.heroText}</p>
        </div>

        <div className={styles.marquee} aria-hidden="true">
          <div>
            <span>{content.marqueeWords?.[0] || "CAREER CLARITY"}</span>
            <i>✦</i>
            <span>{content.marqueeWords?.[1] || "PERSONALISED GUIDANCE"}</span>
            <i>✦</i>
            <span>{content.marqueeWords?.[0] || "CAREER CLARITY"}</span>
            <i>✦</i>
            <span>{content.marqueeWords?.[1] || "PERSONALISED GUIDANCE"}</span>
          </div>
        </div>
      </header>

      <section className={styles.testimonialCallout} aria-label="Testimonials">
        <div className={`wrap ${styles.testimonialCalloutInner}`}>
          <p>Many find their path to success</p>
          <Link className={styles.testimonialLink} href="/testimonials">
            Read Student and Parent Testimonials <b aria-hidden="true">→</b>
          </Link>
        </div>
      </section>

      <section className={styles.pricingSection}>
        <div className="wrap">
          <div className={`${styles.sectionHeading} ${styles.reveal}`}>
            <p className={styles.kicker}>{content.packagesKicker}</p>
            <h2>{content.packagesHeading}</h2>
          </div>

          <div className={styles.packageGrid}>
            {packages
              .filter((plan) => content.packagePresentations?.find((item) => item.id === plan.id)?.visible !== false)
              .sort((a, b) => {
                const aPresentation = content.packagePresentations?.find((item) => item.id === a.id);
                const bPresentation = content.packagePresentations?.find((item) => item.id === b.id);
                return (aPresentation?.displayOrder ?? a.display_order) - (bPresentation?.displayOrder ?? b.display_order);
              })
              .map((plan, index) => {
              const presentation = content.packagePresentations?.find((item) => item.id === plan.id);
              const planName = presentation?.name || plan.name;
              const planDescription = presentation?.description || plan.description;
              const planFeatures = presentation?.features?.length ? presentation.features : plan.features;
              const ctaLabel = presentation?.ctaLabel;
              const hasDiscount =
                plan.discount_percentage > 0;

              const savings =
                plan.original_price - plan.final_price;

              return (
                <article
                  className={`${styles.packageCard} ${
                    plan.is_popular ? styles.popular : ""
                  } ${styles.reveal}`}
                  style={{
                    transitionDelay: `${index * 100}ms`,
                  }}
                  key={plan.id}
                >
                  {plan.is_popular && (
                    <span className={styles.popularLabel}>
                      Most Popular
                    </span>
                  )}

                  {plan.id === "career-discovery" && (
                    <span className={styles.longTermBadge}>
                      <b aria-hidden="true">✦</b>
                      For long term career planning
                    </span>
                  )}

                  <h3>{planName}</h3>

                  <p className={styles.description}>
                    {planDescription}
                  </p>

                  <div className={styles.priceBlock}>
                    {hasDiscount && (
                      <div className={styles.originalPriceRow}>
                        <span className={styles.originalPrice}>
                          ₹{plan.original_price.toLocaleString("en-IN")}
                        </span>

                        <span className={styles.discountBadge}>
                          {plan.discount_percentage}% OFF
                        </span>
                      </div>
                    )}

                    <div className={styles.price}>
                      ₹{plan.final_price.toLocaleString("en-IN")}
                    </div>

                    {hasDiscount && (
                      <p className={styles.savings}>
                        You save ₹{savings.toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>

                  <p className={styles.priceNote}>
                    One-time package price
                  </p>

                  <div className={styles.rule} />

                  <h4>What's included</h4>

                  <ul>
                    {planFeatures.map((feature) => {
                      const isFree =
                        feature.includes("— FREE") ||
                        /1\s+Follow[- ]?up\s+Session\s+FREE/i.test(feature);

                      return (
                        <li
                          key={feature}
                          className={
                            isFree ? styles.freeFeature : undefined
                          }
                        >
                          <b aria-hidden="true">
                            {isFree ? "✦" : "✓"}
                          </b>

                          {isFree ? (
                            <>
                              1 Follow-up Session{" "}
                              <span className={styles.freeLabel}>
                                FREE
                              </span>
                            </>
                          ) : (
                            feature
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  <Link
                    href={`/register?package=${encodeURIComponent(
                      plan.id
                    )}`}
                    className={`${styles.planButton} ${
                      plan.is_popular
                        ? styles.planButtonDark
                        : ""
                    }`}
                  >
                    {plan.id === "complete-career-roadmap"
                      ? "Shape Your Tomorrow"
                      : ctaLabel || (plan.id === "career-clarity"
                        ? "Find your Spark"
                        : "Let's Build Your Future")}{" "}
                    <b>→</b>
                  </Link>
                </article>
              );
            })}
          </div>

          {packages.length === 0 && (
            <p className={styles.description}>
              Our packages are currently being updated. Please check
              back soon.
            </p>
          )}
        </div>
      </section>

      <section className={styles.howSection}>
        <div className="wrap">
          <div className={`${styles.centerHeading} ${styles.reveal}`}>
            <p className={styles.kicker}>{content.howKicker}</p>
            <h2>{content.howHeading}</h2>
            <p>{content.howText}</p>
          </div>

          <div className={styles.stepsGrid}>
            {(content.steps?.length ? content.steps : DEFAULT_PRICING_CONTENT.steps).map((step, index) => (
              <article
                className={`${styles.stepCard} ${styles.reveal}`}
                style={{
                  transitionDelay: `${index * 90}ms`,
                }}
                key={step.number}
              >
                <span>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.faqSection}>
        <div className={`wrap ${styles.faqWrap}`}>
          <div className={`${styles.faqHeading} ${styles.reveal}`}>
            <p className={styles.kicker}>{content.faqKicker}</p>
            <h2>{content.faqHeading}</h2>
          </div>

          <div className={styles.faqList}>
            {(content.faqs?.length ? content.faqs : DEFAULT_PRICING_CONTENT.faqs).map((faq) => (
              <details
                className={styles.reveal}
                key={faq.question}
              >
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.cta}>
        <div className={`wrap ${styles.ctaInner}`}>
          <p className={styles.kicker}>{content.ctaKicker}</p>

          <h2>{content.ctaHeading}</h2>

          <p>{content.ctaText}</p>

          <Link className={styles.ctaButton} href={content.ctaUrl}>
            {content.ctaLabel} <b>→</b>
          </Link>
        </div>
      </section>
    </main>
  );
}
