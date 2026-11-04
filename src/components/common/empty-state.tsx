"use client";


import { useTransition } from "react";
import { useRouter } from "next/navigation";


import Button from "./button";


export default function RefreshButton({
  label,
}: {
  label: string;
}) {
  const router = useRouter();


  const [pending, startTransition] =
    useTransition();


  return (
    <Button
      isLoading={pending}
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
    >
      {label}
    </Button>
  );
}