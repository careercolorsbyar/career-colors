import Link from "next/link";

const explore = [
  ["/about#philosophy", "01", "Our philosophy", "Every child has a unique color."],
  ["/founder", "02", "The founder", "Meet Aastha Rajpal."],
  ["/vision-mission", "03", "Vision & mission", "Purpose for the future."],
  ["/about#approach", "04", "Our approach", "Six dimensions, one complete picture."],
  ["/expertise", "05", "Areas of expertise", "Insight that becomes action."],
  ["/parents", "06", "For parents", "Look beyond the report card."],
  ["/testimonials", "07", "Testimonials", "Stories of clarity and growth."],
];

export default function Home() {
  return (
    <>
      <section className="hero" id="top">
        <div className="hero-grid wrap">
          <div className="hero-copy">
            <p className="eyebrow">Career guidance & holistic development</p>
            <h1>Discover yourself.<br />Decode your <em>potential.</em><br />Design your future.</h1>
            <p className="hero-lede">Because the right career begins with understanding who you truly are.</p>
            <div className="cta-row">
              <Link className="btn btn-dark" href="/about#approach">Explore our approach <b>→</b></Link>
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

      <section className="section home-explore">
        <div className="wrap">
          <div className="section-heading">
            <p className="kicker">Explore CareerColors</p>
            <h2>One philosophy.<br />Many paths to clarity.</h2>
          </div>
          <div className="explore-grid">
            {explore.map(([href, num, title, text]) => (
              <Link className="explore-card" href={href} key={href}>
                <span>{num}</span><h3>{title}</h3><p>{text}</p><b>Explore →</b>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="belief">
        <div className="wrap belief-inner">
          <p className="kicker">Our belief</p>
          <h2>Every child deserves to be understood before being guided.</h2>
          <p>Know yourself. Grow within. Shine beyond.</p>
          <Link className="btn btn-yellow" href="/contact">Begin a conversation <b>→</b></Link>
        </div>
      </section>
    </>
  );
}
