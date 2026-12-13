"use client";


import { useFormStatus } from "react-dom";
import Button from "./button";


export default function SubmitButton({
  label,
}: {
  label: string;
}) {
  const { pending } = useFormStatus();


  return (
    <Button type="submit" isLoading={pending}>
      {label}
    </Button>
  );
}