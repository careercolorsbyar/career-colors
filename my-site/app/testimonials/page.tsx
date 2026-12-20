import PageHero from "../components/PageHero";

const testimonials = [
  {
    name: "Saavi Dawar",
    time: "a month ago",
    quote: "It was a valuable counseling session with clarity and direction on the basis of accurate personality observation of Child.\n\nSo much grateful to Aastha Ma'am for listening so calmly and engaging throughout the session, and for giving meaningful step-by-step action plans to score well in upcoming Board exams.\n\nOn the basis of the psychometric test, she gave guidance and resources for the next career move.\n\nThank you so much Aastha Ma'am for helping us understand the strengths and potential of our child more clearly 🙏🏻\nShukrana 🙏🏻"
  },
  {
    name: "Priyadarshni",
    time: "2 months ago",
    quote: "I hadn't talked to someone openly from like years and things in my head were so confusing and blurry + full of uncertainty. I was so nervous but after just seeing her pleasant face I knew I could be open to her.\n\nShe made me feel heard. She didn't judge a thing I said. She comforted me and helped me discover myself. Her career test really helped me a lot.\n\nThank you Aastha mam. Tusii Great hoo... 🗿🙌🏿"
  },
  {
    name: "Deepa Naraini",
    time: "7 months ago",
    quote: "It was amazingly, just magical, an eye-opening session. Aadi and I have been feeling much more positive and hopeful. You showed his strengths.\n\nI truly want to express my gratitude for the warmth, understanding, and guidance you gave us. The way you understood Aadi beyond academics and recognized his individuality touched me deeply. Your encouraging words gave me a lot of emotional strength and reassurance.\n\nAadi also felt very comfortable with you, and that itself means a lot because children like him open up only when they feel genuinely understood and accepted.\n\nThank you for opening new doors for him and guiding us with such kindness and positivity. We feel grateful to have connected with you and look forward to your continued guidance and support in Aadi's journey.\n\nYou two are gems 💎. Aadi is very lucky to have you as mentor 🧿💫♥️ keep spreading this strength and love to us ♥️"
  },
  {
    name: "Subhash Chand",
    time: "10 months ago",
    quote: "Special thanks to Aastha Mam.\n\nRadhey Radhey G 🇮🇳🙏🇮🇳\n\nLife ka bahut sara confusion lagbhag finish ho gaya hai. Aur mujhe bahut achhi guidelines mili hain Aastha Mam se; unhi ki badolat main ab apni life ki 2nd inning (after my retirement) shuru karne ja raha hoon.\n\nSayad mera ye psychometric test ka decision meri life ko puri tarah change kar dega.\n\nAgain thanks.\nRadhey Radhey G"
  }
];

const googleReviewsUrl =
  "https://www.google.com/search?hl=en-IN&gl=in&q=Career+Colors+House+no.1770+Housing+Board+Sector+3+Kurukshetra+Haryana+136118&ludocid=4339199559152880090#lrd=0x390e41736d8acac3:0x3c37ef024cd6c9da,1";

export default function TestimonialsPage() {
  return (
    <>
      <PageHero
        kicker="Testimonials"
        title="Stories of clarity, confidence & growth."
        text="Experiences shared by students and families guided by CareerColors."
      />

      <section className="section testimonials-section">
        <div className="wrap">
          <div className="testimonials-heading">
            <div>
              <p className="kicker">What families say</p>
              <h2>Real journeys. Meaningful outcomes.</h2>
            </div>
            <a className="btn btn-dark google-reviews" href={googleReviewsUrl} target="_blank" rel="noopener noreferrer">
              And many more... <b>↗</b>
            </a>
          </div>

          <div className="testimonials-grid">
            {testimonials.map((testimonial) => (
              <article className="testimonial-card" key={testimonial.name}>
                <div className="testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div>
                <p className="testimonial-quote">“{testimonial.quote}”</p>
                <div className="testimonial-person">
                  <div className="testimonial-avatar" aria-hidden="true">{testimonial.name.charAt(0)}</div>
                  <div>
                    <h3>{testimonial.name}</h3>
                    <span>{testimonial.time}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
