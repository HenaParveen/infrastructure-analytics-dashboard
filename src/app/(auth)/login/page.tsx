import type { Metadata } from "next";
import LoginPanel from "./_components/login-panel";
import styles from "./login.module.css";


export const metadata: Metadata = {
  title: "Sign in",
};


export default function LoginPage() {
  return (
    <main className={styles.page}>
      <section
        className={styles.story}
        aria-labelledby="workspace-title"
      >
        <div className={styles.brand}>
          <span
            className={styles.brandMark}
            aria-hidden="true"
          >
            IA
          </span>


          <span>Infrastructure Analytics</span>
        </div>


        <div>
          <p className={styles.eyebrow}>
            ONE WORKSPACE. A CLEARER PICTURE.
          </p>


          <h2 id="workspace-title">
            Understand your infrastructure.
            <br />
            Act with confidence.
          </h2>


          <p className={styles.description}>
            Bring device inventory, performance
            metrics and alerts into one focused
            workspace.
          </p>


          <div
            className={styles.sources}
            aria-label="Planned data sources"
          >
            <span>Inventory</span>
            <span>Metrics</span>
            <span>Alerts</span>
          </div>
        </div>


        <p className={styles.storyFooter}>
          Visibility. Context. Better decisions.
        </p>
      </section>


      <section
        className={styles.formArea}
        aria-labelledby="signin-title"
      >
        <LoginPanel />
      </section>
    </main>
  );
}