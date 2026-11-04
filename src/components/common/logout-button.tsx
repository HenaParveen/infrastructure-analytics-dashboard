"use client";


import {
  useRef,
  useState,
} from "react";


import { AUTH_TEXT } from "@/constants/string";
import { ROUTES } from "@/constants/routes";
import { submitAuth } from "@/lib/auth-client";


import Button from "./button";


export default function LogoutButton() {
  const [pending, setPending] =
    useState(false);


  const [error, setError] =
    useState("");


  const inFlight = useRef(false);


  async function logout() {
    if (inFlight.current) return;


    inFlight.current = true;
    setPending(true);
    setError("");


    try {
      await submitAuth(
        ROUTES.authLogout
      );


      window.location.replace(
        ROUTES.login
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
    <div>
      <Button
        onClick={logout}
        isLoading={pending}
      >
        {AUTH_TEXT.dashboard.logout}
      </Button>


      <p role="alert">{error}</p>
    </div>
  );
}