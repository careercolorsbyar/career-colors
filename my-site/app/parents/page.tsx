import PageHero from "../components/PageHero";

export default function ParentsPage() {
  return (
    <>
      <PageHero kicker="Our commitment to parents" title="Look beyond the report card." text="A partnership between child, parents and counsellor creates confident, informed decisions." />
      <section className="section commitment">
        <div className="wrap commitment-grid">
          <div><p className="kicker">Understanding the individual</p><h2>See strengths beyond scores.</h2></div>
          <p>Choosing the right academic stream or career path is one of life's important decisions. We help parents understand abilities, needs and potential, and create the right environment, encouragement and guidance.</p>
        </div>
      </section>
    </>
  );
}
