"use client";

import { useScadSessionContext } from "@/app/_contexts/scad-session-context";
import type { PreviewView } from "@/lib/preview/types";
import {
  fitIssues,
  fitMessage,
  formatMillimeters,
  printerOptionLabel,
  printersByBrand,
} from "@/lib/printers";
import { Button } from "./ui/button";
import { Select } from "./ui/select";

const previewViews: { id: PreviewView; label: string }[] = [
  { id: "solid", label: "Sólido" },
  { id: "mesh", label: "Malha" },
  { id: "plate", label: "Placa" },
];

export function PreviewToolbar() {
  const { view, printer, metrics, setView, selectPrinter } = useScadSessionContext();
  const issues = metrics ? fitIssues(printer, metrics) : [];

  return (
    <div className="pointer-events-auto flex w-full max-w-md flex-col gap-2 rounded-xl border border-zinc-200 bg-white/95 p-2 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
        {previewViews.map((option) => {
          const selected = view === option.id;

          return (
            <Button
              key={option.id}
              variant="segment"
              selected={selected}
              aria-pressed={selected}
              onClick={() => setView(option.id)}
            >
              {option.label}
            </Button>
          );
        })}
      </div>

      {view === "mesh" && metrics ? (
        <p className="px-1 text-center text-xs text-zinc-600 dark:text-zinc-300">
          Largura {formatMillimeters(metrics.width)} mm · Profundidade {formatMillimeters(metrics.depth)} mm
          · Altura {formatMillimeters(metrics.height)} mm
        </p>
      ) : null}

      {view === "plate" ? (
        <>
          <Select
            aria-label="Impressora"
            density="comfortable"
            value={printer.id}
            onChange={(event) => selectPrinter(event.target.value)}
          >
            {printersByBrand().map((group) => (
              <optgroup key={group.brand} label={group.brand}>
                {group.printers.map((item) => (
                  <option key={item.id} value={item.id}>
                    {printerOptionLabel(item)}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
          {printer.note ? <p className="px-1 text-center text-xs text-zinc-500">{printer.note}</p> : null}
          {metrics ? (
            <p
              className={`px-1 text-center text-xs ${
                issues.length > 0
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-700 dark:text-emerald-400"
              }`}
            >
              {fitMessage(issues)}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
