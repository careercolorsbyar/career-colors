import PageHero from "../components/PageHero";

export default function ExpertisePage() {
  return (
    <>
      <PageHero kicker="Areas of expertise" title="Insight that becomes action." text="Structured assessment and development services for students, young professionals and parents." />
      <section className="section expertise">
        <div className="wrap expertise-grid">
          <article className="expertise-card"><h3>Career Assessment & Guidance</h3><ul>{["Psychometric assessment and interpretation","Personality profiling","Aptitude and interest analysis","Career exploration and mapping","Subject and stream selection","College and course guidance"].map(x => <li key={x}>{x}</li>)}</ul></article>
          <article className="expertise-card"><h3>Student Development & Growth</h3><ul>{["Emotional intelligence and self-awareness","Confidence and personality development","Values-based development","Resilience and mindset","Decision-making and problem-solving","Communication and interpersonal skills"].map(x => <li key={x}>{x}</li>)}</ul></article>
        </div>
      </section>
    </>
  );
}
