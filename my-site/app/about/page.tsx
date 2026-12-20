import Link from "next/link";

const approach = [
  ["01", "Self-Discovery & Personality", "Understand personality preferences, behavioural patterns, communication styles and natural tendencies."],
  ["02", "Aptitude, Abilities & Interests", "Identify cognitive strengths, abilities and potential career directions through structured exploration."],
  ["03", "Emotional Intelligence", "Build emotional awareness, empathy, resilience, stress management and constructive coping."],
  ["04", "Core Values & Character", "Encourage integrity, responsibility, compassion, gratitude and ethical decision-making."],
  ["05", "Confidence & Life Skills", "Develop communication, adaptability, critical thinking, leadership and problem-solving."],
  ["06", "Career Clarity & Readiness", "Connect strengths and aspirations with educational pathways and actionable career roadmaps."]
];

export default function AboutPage() {
  return (
    <>
      <section className="hero" id="top">
        <div className="hero-grid wrap">
          <div className="hero-copy">
            <p className="eyebrow">Career guidance & holistic development</p>
            <h1>Discover yourself.<br />Decode your <em>potential.</em><br />Design your future.</h1>
            <p className="hero-lede">Because the right career begins with understanding who you truly are.</p>
            <div className="cta-row">
              <Link className="btn btn-dark" href="#approach">Explore our approach <b>→</b></Link>
              <Link className="text-link" href="/founder">Meet Aastha</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-a" />
            <div className="orbit orbit-b" />
            <div className="color-card card-cyan">SELF<br /><b>AWARENESS</b></div>
            <div className="color-card card-pink">PERSONAL<br /><b>POTENTIAL</b></div>
            <div className="color-card card-yellow">CAREER<br /><b>CLARITY</b></div>
            <div className="hero-monogram">CC</div>
          </div>
        </div>
        <div className="marquee"><div>
          <span>KNOW YOURSELF</span><i>✦</i><span>GROW WITHIN</span><i>✦</i><span>SHINE BEYOND</span><i>✦</i>
          <span>KNOW YOURSELF</span><i>✦</i><span>GROW WITHIN</span><i>✦</i><span>SHINE BEYOND</span><i>✦</i>
        </div></div>
      </section>

      <section className="section philosophy" id="philosophy">
        <div className="wrap">
          <p className="kicker">Our philosophy</p>
          <h2>Every child has a unique color.<br /><em>Let's discover it.</em></h2>
          <div className="philosophy-grid">
            <p className="lead">No two individuals are exactly alike. Every child has a unique combination of personality traits, abilities, interests, emotional patterns, values, motivations and aspirations.</p>
            <div><p>The challenge is not to fit every child into predefined career options, but to understand their individuality and help them find a path where they can grow, contribute and thrive.</p><p>We don't just help students choose careers. We help them understand themselves.</p></div>
          </div>
        </div>
      </section>

      <section className="section approach" id="approach">
        <div className="wrap">
          <div className="section-heading">
            <p className="kicker">Our approach — beyond career counselling</p>
            <h2>Six dimensions.<br />One complete picture.</h2>
          </div>
          <div className="approach-grid">
            {approach.map(([num, title, text]) => <article className="dimension" key={num}><span>{num}</span><h3>{title}</h3><p>{text}</p></article>)}
          </div>
        </div>
      </section>
    </>
  );
}
