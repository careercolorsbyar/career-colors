import PageHero from "../components/PageHero";
import Link from "next/link";
import { getPublishedPageContent } from "@/lib/website-editor";
import { DEFAULT_TESTIMONIALS_CONTENT, type TestimonialsPageContent } from "@/lib/website-content";
import type { Metadata } from "next";
import { getSiteUrl, publicAlternates } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Student Testimonials",
  description:
    "Read student and family experiences with Career Colors career counselling, career guidance and psychometric assessment.",
  alternates: publicAlternates("/testimonials"),
};

export default async function TestimonialsPage() {
  const published = await getPublishedPageContent<TestimonialsPageContent>("testimonials", DEFAULT_TESTIMONIALS_CONTENT);
  const content: TestimonialsPageContent = {
    ...DEFAULT_TESTIMONIALS_CONTENT,
    ...published,
    testimonials: Array.isArray(published.testimonials) ? published.testimonials : DEFAULT_TESTIMONIALS_CONTENT.testimonials,
  };
  const testimonials = content.testimonials
    .filter((testimonial) => testimonial.visible !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  const siteUrl = getSiteUrl();

  return (
    <>
      {siteUrl && (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", url: siteUrl },
            { name: "Testimonials", url: `${siteUrl}/testimonials` },
          ])}
        />
      )}
      <PageHero kicker={content.heroKicker} title={content.heroHeading} text={content.heroText} />

      <section className="section testimonials-section">
        <div className="wrap">
          <div className="testimonials-heading">
            <div>
              <p className="kicker">{content.sectionKicker}</p>
              <h2>{content.sectionHeading}</h2>
            </div>
            <a className="btn btn-dark google-reviews" href={content.googleReviewsUrl} target="_blank" rel="noopener noreferrer">
              {content.googleReviewsLabel} <b>↗</b>
            </a>
            <Link className="text-link" href="/pricing">
              Explore Career Guidance Packages
            </Link>
          </div>

          <div className="testimonials-grid">
            {testimonials.map((testimonial) => (
              <article className="testimonial-card" key={`${testimonial.name}-${testimonial.displayOrder}`}>
                <div className="testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div>
                <p className="testimonial-quote">“{testimonial.quote}”</p>
                <div className="testimonial-person">
                  {testimonial.image ? (
                    <img className="testimonial-avatar" src={testimonial.image} alt={testimonial.imageAlt || testimonial.name} />
                  ) : (
                    <div className="testimonial-avatar" aria-hidden="true">{testimonial.name.charAt(0)}</div>
                  )}
                  <div><h3>{testimonial.name}</h3><span>{testimonial.time}</span></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
