
import { Suspense } from "react";
import LoadingScreen from "../../components/LoadingScreen";
import Image from "next/image";
import { loginStudent } from "./actions";
import { StudentLoginError } from "./StudentLoginError";
import styles from "./page.module.css";

export default function StudentLoginPage() {
  return (
    <main className={styles.page}>
      <div className={styles.backdropShape} aria-hidden="true" />
      <section className={styles.card} aria-labelledby="student-login-title">
        <Image
          className={styles.logo}
          src="/images/career color logo.png"
          alt="CareerColours"
          width={190}
          height={72}
        />

        <p className={styles.kicker}>Student Portal</p>
        <h1 id="student-login-title">Student Login</h1>
        <p className={styles.intro}>
          Sign in to access your CareerColors dashboard.
        </p>

        <p className={styles.registeredNote}>
          This is only for the Registered Students
        </p>

        <Suspense fallback={<LoadingScreen />}>
          <StudentLoginError />
        </Suspense>

        <form action={loginStudent} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="studentId">Student ID</label>
            <input
              id="studentId"
              name="studentId"
              placeholder="Enter your Student ID"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className={styles.submit}>
            Log In <b aria-hidden="true">→</b>
          </button>
        </form>

        <p className={styles.credentials}>
          Login credentials were provided by CareerColors.
        </p>
      </section>
    </main>
  );
}
