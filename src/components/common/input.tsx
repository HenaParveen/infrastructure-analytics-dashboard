import type { InputHTMLAttributes } from "react";
import styles from "./common.module.css";


type InputProps =
  InputHTMLAttributes<HTMLInputElement> & {
    id: string;
    label: string;
    error?: string;
  };


export default function Input({
  id,
  label,
  error,
  className,
  ...props
}: InputProps) {
  const errorId = `${id}-error`;


  const describedBy =
    [
      props["aria-describedby"],
      error ? errorId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;


  return (
    <div className={styles.field}>
      <label
        className={styles.label}
        htmlFor={id}
      >
        {label}
      </label>


      <input
        {...props}
        id={id}
        className={[styles.input, className]
          .filter(Boolean)
          .join(" ")}
        aria-invalid={
          error ? true : props["aria-invalid"]
        }
        aria-describedby={describedBy}
      />


      {error && (
        <p
          className={styles.fieldError}
          id={errorId}
        >
          {error}
        </p>
      )}
    </div>
  );
}