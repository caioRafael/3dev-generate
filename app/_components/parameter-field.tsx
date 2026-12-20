"use client";

import { useScadSessionContext } from "@/app/_contexts/scad-session-context";
import type { ModelParameter } from "@/lib/models";
import { parameterLabel } from "@/lib/scad-source";
import { FileInput } from "./ui/file-input";
import { Select } from "./ui/select";
import { TextInput } from "./ui/text-input";

const colorLabels: Record<string, string> = {
  red: "Vermelho",
  blue: "Azul",
  green: "Verde",
  yellow: "Amarelo",
  white: "Branco",
};

const colorSwatches: Record<string, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  green: "#22c55e",
  yellow: "#eab308",
  white: "#f8fafc",
};

export function ParameterField({ parameter }: { parameter: ModelParameter }) {
  const { values, previewUrl, updateValue, handleImage } = useScadSessionContext();
  const value = values[parameter.name] ?? parameter.default;

  if (parameter.type === "image") {
    return (
      <div className="flex flex-col gap-2 text-sm">
        <span>{parameterLabel(parameter.name)}</span>
        <FileInput
          accept="image/*,.svg,image/svg+xml"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) handleImage(file);
          }}
        />
        {previewUrl ? (
          // Blob SVG gerado no cliente; next/image não otimiza esse endereço.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Vetor da imagem"
            className="h-28 w-full rounded-md border border-zinc-200 bg-white object-contain dark:border-zinc-700"
          />
        ) : null}
        <span className="text-xs text-zinc-500">Fundo transparente fica de fora.</span>
      </div>
    );
  }

  if (parameter.type === "number") {
    return (
      <label className="flex flex-col gap-2 text-sm">
        <span className="flex items-center justify-between">
          <span>{parameterLabel(parameter.name)}</span>
          <span className="tabular-nums text-zinc-500">{value}</span>
        </span>
        <input
          type="range"
          min={parameter.min}
          max={parameter.max}
          step={parameter.step}
          value={Number(value)}
          onChange={(event) => updateValue(parameter.name, Number(event.target.value))}
        />
      </label>
    );
  }

  if (parameter.type === "text") {
    return (
      <label className="flex flex-col gap-2 text-sm">
        <span>{parameterLabel(parameter.name)}</span>
        <TextInput
          maxLength={parameter.maxLength ?? 32}
          value={String(value)}
          onChange={(event) => updateValue(parameter.name, event.target.value)}
        />
      </label>
    );
  }

  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{parameterLabel(parameter.name)}</span>
      <span className="flex items-center gap-2">
        <span
          className="size-4 rounded-full border border-zinc-300"
          style={{ backgroundColor: colorSwatches[String(value)] ?? String(value) }}
        />
        <Select value={String(value)} onChange={(event) => updateValue(parameter.name, event.target.value)}>
          {(parameter.options ?? []).map((option) => (
            <option key={option} value={option}>
              {colorLabels[option] ?? option}
            </option>
          ))}
        </Select>
      </span>
    </label>
  );
}
