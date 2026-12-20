import Link from "next/link";

export default function PageHero({ kicker, title, text, href = "/contact", cta = "Start your journey" }: {
  kicker: string;
  title: string;
  text: string;
  href?: string;
  cta?: string;
}) {
  return (
    <header className="page-hero">
      <div className="wrap">
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="page-hero-lede">{text}</p>
        <Link className="btn btn-dark" href={href}>{cta} <b>→</b></Link>
      </div>
    </header>
  );
}
