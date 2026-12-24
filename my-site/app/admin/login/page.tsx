
import { Suspense } from "react";
import LoadingScreen from "../../components/LoadingScreen";
import { loginAdmin } from "./actions";
import { LoginError } from "./LoginError";
import styles from "./page.module.css";

export default function AdminLoginPage() {
  return (
    <main className={styles.loginPage}>
      <section className={styles.brandPanel} aria-label="CareerColors">
        <div className={styles.brandRow}>
          <img
            src="/images/career color logo.png"
            alt="CareerColors"
            className={styles.logo}
          />
          <span className={styles.adminLabel}>Admin portal</span>
        </div>

        <div className={styles.brandCopy}>
          <p className={styles.kicker}>
            Career guidance & holistic development
          </p>
          <h1>
            Welcome back to
            <br />
            <em>CareerColors.</em>
          </h1>
          <p className={styles.lede}>
            Know yourself. Grow within. Shine beyond.
          </p>
        </div>

        <div className={styles.art} aria-hidden="true">
          <div className={styles.orbitA} />
          <div className={styles.orbitB} />
          <div className={`${styles.colorCard} ${styles.cardBlue}`}>
            SELF<br /><b>AWARENESS</b>
          </div>
          <div className={`${styles.colorCard} ${styles.cardPink}`}>
            PERSONAL<br /><b>POTENTIAL</b>
          </div>
          <div className={`${styles.colorCard} ${styles.cardYellow}`}>
            CAREER<br /><b>CLARITY</b>
          </div>
          <div className={styles.monogram}>CC</div>
        </div>
      </section>

      <section className={styles.formPanel}>
        <div className={styles.loginCard}>
          <p className={styles.cardKicker}>Secure access</p>
          <h2>Admin login</h2>
          <p className={styles.cardIntro}>
            Sign in to manage CareerColors.
          </p>

          <Suspense fallback={<LoadingScreen />}>
            <LoginError />
          </Suspense>

          <form action={loginAdmin} className={styles.form}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@careercolors.com"
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
            />

            <button type="submit">
              Log in <b aria-hidden="true">→</b>
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
