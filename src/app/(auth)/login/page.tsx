import type { Metadata } from "next";
import { redirect } from "next/navigation";


import { AUTH_TEXT } from "@/constants/string";
import { ROUTES } from "@/constants/routes";


import { getAuthConfig } from "@/app/api/_shared/env";
import { getSession } from "@/app/api/auth/_server/session";


import LoginPanel from "./_components/login-panel";
import styles from "./login.module.css";


export const metadata: Metadata = {
  title: AUTH_TEXT.login.pageTitle,
};


export default async function LoginPage() {
  if (await getSession()) {
    redirect(ROUTES.dashboard);
  }


  const isMock =
    getAuthConfig().mode === "mock";


  const text = AUTH_TEXT.app;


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
            {text.initials}
          </span>


          <span>{text.name}</span>
        </div>


        <div>
          <p className={styles.eyebrow}>
            {text.eyebrow}
          </p>


          <h2 id="workspace-title">
            {text.headline}
            <br />
            {text.headlineNext}
          </h2>


          <p className={styles.description}>
            {text.description}
          </p>


          <div
            className={styles.sources}
            aria-label={text.sourcesLabel}
          >
            {text.sources.map(source => (
              <span key={source}>
                {source}
              </span>
            ))}
          </div>
        </div>


        <p className={styles.storyFooter}>
          {text.footer}
        </p>
      </section>


      <section
        className={styles.formArea}
        aria-labelledby="signin-title"
      >
        <LoginPanel isMock={isMock} />
      </section>
    </main>
  );
}