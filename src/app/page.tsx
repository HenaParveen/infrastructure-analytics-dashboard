import { redirect } from "next/navigation";


import { ROUTES } from "@/constants/routes";
import { getSession } from "./api/auth/_server/session";


export default async function HomePage() {
  redirect(
    (await getSession())
      ? ROUTES.dashboard
      : ROUTES.login
  );
}