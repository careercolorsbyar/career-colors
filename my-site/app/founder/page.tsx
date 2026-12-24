import PageHero from "../components/PageHero";
import { getPublishedPageContent } from "@/lib/website-editor";
import { DEFAULT_FOUNDER_CONTENT, type FounderPageContent } from "@/lib/website-content";

export default async function FounderPage() {
  const published = await getPublishedPageContent<FounderPageContent>("founder", DEFAULT_FOUNDER_CONTENT);
  const content = { ...DEFAULT_FOUNDER_CONTENT, ...published };
  const principles = content.principles?.length ? content.principles : DEFAULT_FOUNDER_CONTENT.principles;
  const paragraphs = content.biographyParagraphs?.length ? content.biographyParagraphs : DEFAULT_FOUNDER_CONTENT.biographyParagraphs;

  return (
    <>
      <PageHero kicker={content.heroKicker} title={content.heroTitle} text={content.heroText} />

      <section className="section founder">
        <div className="wrap founder-grid founder-stage">
          <div className="portrait founder-portrait">
            <img src={content.profileImage || DEFAULT_FOUNDER_CONTENT.profileImage} alt={content.profileAlt || DEFAULT_FOUNDER_CONTENT.profileAlt} />
            <div className="portrait-tag">{content.portraitTag}</div>
            <div className="portrait-accent accent-yellow" aria-hidden="true">CC</div>
          </div>

          <div className="founder-copy founder-story">
            <p className="kicker founder-kicker">{content.biographyKicker}</p>
            <h2>{content.biographyHeading}</h2>
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="founder-highlight">
              <span>{content.highlightLabel}</span>
              <p>{content.highlightText}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section founder-principles">
        <div className="wrap">
          <div className="section-heading">
            <p className="kicker">{content.principlesKicker}</p>
            <h2>{content.principlesHeading}</h2>
          </div>
          <div className="principle-grid">
            {principles.map((principle) => (
              <article className="principle-card" key={principle.number}>
                <span>{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="founder-cta">
        <div className="wrap">
          <p className="kicker">{content.ctaKicker}</p>
          <h2>{content.ctaHeading}</h2>
        </div>
      </section>
    </>
  );
}
