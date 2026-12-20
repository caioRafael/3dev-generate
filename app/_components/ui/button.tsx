import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "outline" | "segment";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  selected?: boolean;
}

const base = "rounded-md px-3 py-1.5 text-sm";

const variants: Record<Exclude<ButtonVariant, "segment">, string> = {
  primary: "bg-zinc-900 text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900",
  outline: "border border-zinc-300 disabled:opacity-50 dark:border-zinc-700",
};

function segmentClass(selected: boolean) {
  return selected
    ? "bg-white font-medium text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"
    : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200";
}

function classes(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  selected = false,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes(base, variant === "segment" ? segmentClass(selected) : variants[variant], className)}
      {...props}
    />
  );
}
