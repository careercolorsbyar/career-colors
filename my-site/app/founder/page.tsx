import PageHero from "../components/PageHero";

const principles = [
  ["01", "Understand the individual", "Growth begins by seeing abilities, emotions, values and aspirations together."],
  ["02", "Look beyond achievement", "Education is more than marks—it is about nurturing the complete person."],
  ["03", "Guide with insight", "Assessment, counselling and academic understanding become a practical roadmap."]
];

export default function FounderPage() {
  return (
    <>
      <PageHero
        kicker="About the founder"
        title="Aastha Rajpal"
        text="Founder & Lead Career Strategist · Career Analyst · Psychometric Assessment & Student Development Professional"
      />

      <section className="section founder">
        <div className="wrap founder-grid founder-stage">
          <div className="portrait founder-portrait">
            <img src="/images/aastha pic.jpeg" alt="Aastha Rajpal" />
            <div className="portrait-tag">15+ years in education</div>
            <div className="portrait-accent accent-yellow" aria-hidden="true">CC</div>
          </div>

          <div className="founder-copy founder-story">
            <p className="kicker founder-kicker">The person behind CareerColors</p>
            <h2>Guiding potential with clarity and care.</h2>
            <p>Aastha is an experienced educator and career analyst with over 15 years of experience. Holding an M.Sc. in Mathematics, she combines academic expertise, analytical thinking, psychological insight and a deep understanding of human potential.</p>
            <p>Her guiding belief is that education is not merely about achievement—it is about understanding, nurturing and developing the complete individual.</p>
            <div className="founder-highlight">
              <span>Her approach</span>
              <p>Through CareerColors, psychometric assessment, personality profiling, aptitude and interest analysis, academic understanding and personalized counselling come together to support meaningful choices.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section founder-principles">
        <div className="wrap">
          <div className="section-heading">
            <p className="kicker">The guiding philosophy</p>
            <h2>Insight becomes meaningful when it serves the individual.</h2>
          </div>
          <div className="principle-grid">
            {principles.map(([number, title, text]) => (
              <article className="principle-card" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="founder-cta">
        <div className="wrap">
          <p className="kicker">CareerColors</p>
          <h2>Know yourself. Grow within. Shine beyond.</h2>
        </div>
      </section>
    </>
  );
}
