import styles from "./LoadingScreen.module.css";

type LoadingScreenProps = {
  fullScreen?: boolean;
};

export default function LoadingScreen({ fullScreen = false }: LoadingScreenProps) {
  return (
    <div
      className={`${styles.loadingScreen}${fullScreen ? ` ${styles.fullScreen}` : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Preparing your space"
    >
      <div className={styles.loadingContent}>
        <div className={styles.brandMark} aria-hidden="true">
          <span className={`${styles.orbit} ${styles.orbitYellow}`} />
          <span className={`${styles.orbit} ${styles.orbitPink}`} />
          <span className={`${styles.orbit} ${styles.orbitMint}`} />
          <span className={`${styles.orbit} ${styles.orbitBlue}`} />
          <div className={styles.monogram}>CC</div>
        </div>

        <p className={styles.loadingText}>Preparing your space...</p>

        <div className={styles.dots} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}