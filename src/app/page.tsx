import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      {/* Background Effects */}
      <div className={`${styles.orb} ${styles.orb1} animate-pulse`} />
      <div className={`${styles.orb} ${styles.orb2} animate-pulse`} />
      
      <section className={styles.hero}>
        <div className={styles.textContainer}>
          <h1 className={`${styles.title} text-gradient animate-fade-in`}>
            Coming Soon
          </h1>
        </div>

        <div className={`${styles.minimalFooter} animate-fade-in`}>
          <div className={styles.line}></div>
          <p>ALI DARI | FULL-STACK ENGINEER</p>
          <div className={styles.line}></div>
        </div>
      </section>
    </main>
  );
}
