import type { InputHTMLAttributes } from "react";
import { fieldControlClass } from "./field-control";

export function TextInput({ className, type = "text", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} type={type} className={fieldControlClass("compact", className)} />;
}
