import fs from "node:fs";
import path from "node:path";

export interface ModelParameter {
  name: string;
  type: "number" | "color" | "text" | "image";
  default: number | string;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
  maxLength?: number;
}

export interface ModelConfig {
  name: string;
  description?: string;
  parameters: ModelParameter[];
}

export interface ModelSummary {
  slug: string;
  name: string;
  description?: string;
}

export interface ModelRecord extends ModelSummary {
  code: string;
  config: ModelConfig;
}

const modelsDirectory = path.join(process.cwd(), "public/models");

function readModels(): ModelRecord[] {
  if (!fs.existsSync(modelsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(modelsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const configPath = path.join(modelsDirectory, entry.name, "config.json");
      const scadPath = path.join(modelsDirectory, entry.name, "model.scad");

      if (!fs.existsSync(configPath) || !fs.existsSync(scadPath)) {
        return [];
      }

      const config = JSON.parse(fs.readFileSync(configPath, "utf8")) as ModelConfig;

      return [
        {
          slug: entry.name,
          name: config.name,
          description: config.description,
          code: fs.readFileSync(scadPath, "utf8"),
          config,
        },
      ];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function listModels(): ModelSummary[] {
  return readModels().map(({ slug, name, description }) => ({
    slug,
    name,
    description,
  }));
}

export function getModel(slug: string): ModelRecord | null {
  return readModels().find((model) => model.slug === slug) ?? null;
}
