import type { ModelParameter } from "@/lib/models";
import type { OpenSCADFile } from "@/lib/openscad";
import { buildExtrusion, type TracedImage } from "@/lib/vectorize";

export type ParameterValue = number | string;

export function parameterLabel(name: string) {
  const text = name.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function applyParameters(
  code: string,
  parameters: ModelParameter[],
  values: Record<string, ParameterValue>,
) {
  const overrides = parameters.flatMap((parameter) => {
    if (parameter.type === "image") return [];

    const value = values[parameter.name] ?? parameter.default;

    if (parameter.type === "color" || parameter.type === "text") {
      return [`${parameter.name} = ${JSON.stringify(String(value))};`];
    }

    return [`${parameter.name} = ${Number(value)};`];
  });

  return `${code}\n${overrides.join("\n")}\n`;
}

export function composeSource(
  code: string,
  parameters: ModelParameter[],
  values: Record<string, ParameterValue>,
  traced: TracedImage | null,
) {
  const base = applyParameters(code, parameters, values);
  if (!traced) return { source: base, files: [] as OpenSCADFile[] };

  const largura = Number(values.largura ?? 80);
  const extrusion = buildExtrusion(traced, largura, {
    asModule: code.includes("desenho()"),
  });

  return {
    source: `${base}\n${extrusion.scad}`,
    files: extrusion.files,
  };
}

export function fileKey(file: File, colors: number) {
  return `${file.name}:${file.size}:${file.lastModified}:${colors}`;
}
