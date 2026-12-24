
"use client";

import { useSearchParams } from "next/navigation";
import styles from "./page.module.css";

export function StudentLoginError() {
  const searchParams = useSearchParams();
  const hasError = searchParams.get("error") === "invalid";

  if (!hasError) return null;

  return (
    <div role="alert" className={styles.loginError}>
      Incorrect email or password. Please try again.
    </div>
  );
}
