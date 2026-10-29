import type { ButtonHTMLAttributes } from "react";
import styles from "./common.module.css";


type ButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    isLoading?: boolean;
  };


export default function Button({
  children,
  isLoading = false,
  disabled,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={[styles.button, className]
        .filter(Boolean)
        .join(" ")}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {isLoading ? "Please wait…" : children}
    </button>
  );
}