import PageHero from "../components/PageHero";

export default function VisionMissionPage() {
  return (
    <>
      <PageHero kicker="Our purpose" title="Vision & mission" text="A generation of self-aware individuals making informed decisions about education, careers and life." />
      <section className="section vision-mission">
        <div className="wrap split-cards">
          <article className="vision-card"><p className="kicker">Our vision</p><h2>A generation that knows who they are.</h2><p>To create self-aware, confident, emotionally intelligent, value-driven and purpose-oriented individuals.</p></article>
          <article className="mission-card"><p className="kicker">Our mission</p><h2>Transform the way choices are made.</h2><ul><li>Scientific, structured and personalized guidance</li><li>Strengths, abilities, interests and personality insights</li><li>Emotional awareness and decision-making skills</li><li>Integrity, empathy and social responsibility</li><li>Choices beyond pressure and expectations</li></ul></article>
        </div>
      </section>
    </>
  );
}
