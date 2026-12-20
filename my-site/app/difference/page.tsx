import PageHero from "../components/PageHero";

const differences = [
  ["01", "Individual-Centric", "Every student is unique, and every journey is personalized."],
  ["02", "Beyond Academic Scores", "We understand the complete individual, not only marks."],
  ["03", "Assessment-Based", "Structured psychometric tools create meaningful insight."],
  ["04", "Whole-Person Development", "Emotional strength, values and self-awareness matter."],
  ["05", "Parent Involved", "Meaningful parent participation supports growth."],
  ["06", "Action-Oriented", "Insights become practical academic and career roadmaps."]
];

export default function DifferencePage() {
  return (
    <>
      <PageHero kicker="What makes CareerColors different?" title="Personal insight. Practical direction." text="An individual-centric approach that looks beyond scores and turns understanding into action." />
      <section className="section difference"><div className="wrap difference-list">{differences.map(([num,title,text]) => <article key={num}><span>{num}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    </>
  );
}
