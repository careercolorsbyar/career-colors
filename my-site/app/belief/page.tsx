import Link from "next/link";
import PageHero from "../components/PageHero";

export default function BeliefPage() {
  return (
    <>
      <PageHero kicker="Our belief" title="Understand before being guided." text="A career is important, but identity, values, emotional strength and the ability to contribute positively matter equally." />
      <section className="belief"><div className="wrap belief-inner"><h2>Know yourself. Grow within. Shine beyond.</h2><p>Discovering potential. Nurturing personalities. Building meaningful futures.</p><Link className="btn btn-yellow" href="/contact">Begin a conversation <b>→</b></Link></div></section>
    </>
  );
}
