import { submitEnquiry } from "./actions";
import PageHero from "../components/PageHero";

export default function ContactPage() {
  return (
    <>
      <PageHero kicker="Contact CareerColors" title="Begin a conversation." text="Share your goals or questions. Our team will help you identify the right next step." cta="Explore our approach" href="/approach" />
      <section className="section form-section">
        <div className="wrap form-layout">
          <div className="form-intro"><p className="kicker">Send an enquiry</p><h2>Let's understand the person behind the question.</h2><p>Tell us a little about yourself and what support you are looking for.</p></div>
          <form action={submitEnquiry} className="site-form">
            <label>Full name<input name="full_name" required maxLength={100} /></label>
            <label>Email address<input name="email" type="email" required maxLength={254} /></label>
            <label>Phone<input name="phone" type="tel" maxLength={25} /></label>
            <label>Message<textarea name="message" required maxLength={3000} /></label>
            <button type="submit" className="btn btn-dark">Send enquiry <b>→</b></button>
          </form>
        </div>
      </section>
    </>
  );
}
