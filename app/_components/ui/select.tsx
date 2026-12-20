import type { SelectHTMLAttributes } from "react";
import { fieldControlClass, type FieldDensity } from "./field-control";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  density?: FieldDensity;
}

export function Select({ className, density = "compact", ...props }: SelectProps) {
  return <select {...props} className={fieldControlClass(density, className)} />;
}
