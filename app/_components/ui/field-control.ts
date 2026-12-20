export type FieldDensity = "compact" | "comfortable";

const densityClass: Record<FieldDensity, string> = {
  compact: "px-2 py-1",
  comfortable: "px-2 py-1.5 text-sm",
};

export function fieldControlClass(density: FieldDensity = "compact", className?: string) {
  return [
    "w-full rounded-md border border-zinc-300 bg-transparent dark:border-zinc-700",
    densityClass[density],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
