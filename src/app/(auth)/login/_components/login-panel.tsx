"use client";


import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";


import Button from "@/components/common/button";
import Input from "@/components/common/input";


import { AUTH_TEXT } from "@/constants/string";
import { ROUTES } from "@/constants/routes";
import { submitAuth } from "@/lib/auth-client";


import styles from "../login.module.css";


export default function LoginPanel({
  isMock,
}: {
  isMock: boolean;
}) {
  const [showPassword, setShowPassword] =
    useState(false);


  const [pending, setPending] =
    useState(false);


  const [error, setError] =
    useState("");


  const inFlight = useRef(false);


  const errorRef =
    useRef<HTMLParagraphElement>(null);


  const text = AUTH_TEXT.login;


  useEffect(() => {
    if (error) {
      errorRef.current?.focus();
    }
  }, [error]);


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();


    if (inFlight.current) return;


    const data = new FormData(
      event.currentTarget
    );


    inFlight.current = true;
    setPending(true);
    setError("");


    try {
      await submitAuth(
        ROUTES.authLogin,
        {
          email: data.get("email"),
          password: data.get("password"),
        }
      );


      // Fresh document request:
      // do not reuse a pre-login router snapshot.
      window.location.replace(
        ROUTES.dashboard
      );
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : AUTH_TEXT.common.networkError
      );
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }


  return (
    <div className={styles.panel}>
      <span className={styles.milestone}>
        {isMock
          ? text.mockLabel
          : text.liveLabel}
      </span>


      <h1 id="signin-title">
        {text.title}
      </h1>


      <p className={styles.subtitle}>
        {text.subtitle}
      </p>


      <form
        className={styles.form}
        action={ROUTES.authLogin}
        method="post"
        onSubmit={handleSubmit}
        onInput={() => setError("")}
        aria-busy={pending}
      >
        <Input
          id="login-email"
          label={text.email}
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={text.emailPlaceholder}
          maxLength={254}
          disabled={pending}
          required
        />


        <div className={styles.passwordGroup}>
          <Input
            id="login-password"
            label={text.password}
            name="password"
            type={
              showPassword
                ? "text"
                : "password"
            }
            autoComplete="current-password"
            maxLength={256}
            disabled={pending}
            required
          />


          <button
            className={styles.reveal}
            type="button"
            disabled={pending}
            aria-controls="login-password"
            onClick={() => {
              setShowPassword(
                previous => !previous
              );
            }}
          >
            {showPassword
              ? text.hidePassword
              : text.showPassword}
          </button>
        </div>


        <Button
          className={styles.submit}
          type="submit"
          isLoading={pending}
        >
          {text.submit}
        </Button>


        <p
          className={styles.feedback}
          role="alert"
          tabIndex={-1}
          ref={errorRef}
        >
          {error}
        </p>
      </form>


      <p className={styles.integrationNote}>
        {isMock
          ? text.mockNote
          : text.liveNote}
      </p>
    </div>
  );
}