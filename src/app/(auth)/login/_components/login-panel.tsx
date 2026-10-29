"use client";

import {
  useState,
  type FormEvent,
} from "react";


import Button from "@/components/common/button";
import Input from "@/components/common/input";
import { LOGIN_STRINGS } from "./strings";
import styles from "../login.module.css";


export default function LoginPanel() {
  const [showPassword, setShowPassword] =
    useState(false);


  const [notice, setNotice] = useState("");


  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();


    setNotice(LOGIN_STRINGS.successNotice);
  }


  return (
    <div className={styles.panel}>

      <h1 id="signin-title">{LOGIN_STRINGS.title}</h1>


      <p className={styles.subtitle}>
        {LOGIN_STRINGS.subtitle}
      </p>


      <form
        className={styles.form}
        method="post"
        onSubmit={handleSubmit}
        onInput={() => setNotice("")}
      >
        <Input
          id="login-email"
          label={LOGIN_STRINGS.emailLabel}
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={LOGIN_STRINGS.emailPlaceholder}
          required
        />


        <div className={styles.passwordGroup}>
          <Input
            id="login-password"
            label={LOGIN_STRINGS.passwordLabel}
            name="password"
            type={
              showPassword ? "text" : "password"
            }
            autoComplete="current-password"
            required
          />


          <button
            className={styles.reveal}
            type="button"
            aria-controls="login-password"
            onClick={() =>
              setShowPassword(
                (previous) => !previous
              )
            }
          >
            {showPassword
              ? LOGIN_STRINGS.revealPasswordHide
              : LOGIN_STRINGS.revealPasswordShow}
          </button>
        </div>


        <Button
          className={styles.submit}
          type="submit"
        >
          {LOGIN_STRINGS.submit}
        </Button>


        <p
          className={styles.feedback}
          role="status"
        >
          {notice}
        </p>
      </form>
    </div>
  );
}