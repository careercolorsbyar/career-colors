
import { submitEnquiry } from "./actions";

export default function ContactPage() {
  return (
    <main>
      <h1>Contact Career Colours</h1>

      <form action={submitEnquiry}>
        <label>
          Full name
          <input
            name="full_name"
            required
            maxLength={100}
          />
        </label>

        <label>
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={254}
          />
        </label>

        <label>
          Phone
          <input
            name="phone"
            type="tel"
            maxLength={25}
          />
        </label>

        <label>
          Message
          <textarea
            name="message"
            required
            maxLength={3000}
          />
        </label>

        <button type="submit">Send enquiry</button>
      </form>
    </main>
  );
}

