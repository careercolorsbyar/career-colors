import PageHero from "../components/PageHero";
import { getPublishedPageContent } from "@/lib/website-editor";
import { DEFAULT_TESTIMONIALS_CONTENT, type TestimonialsPageContent } from "@/lib/website-content";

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

  return (
    <>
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
