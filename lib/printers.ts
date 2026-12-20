export interface PrinterPlate {
  x: number;
  y: number;
}

export interface Printer {
  id: string;
  brand: "Bambu Lab" | "Creality";
  name: string;
  /** Retângulo desenhado na visão da placa, em mm. */
  plate: PrinterPlate;
  /** Altura útil, em mm. Vale só para o aviso de encaixe. */
  height: number;
  /** Área útil no plano, quando difere da placa desenhada. */
  usable?: PrinterPlate;
  note?: string;
}

export interface ModelSize {
  width: number;
  depth: number;
  height: number;
}

export type FitAxis = "largura" | "profundidade" | "altura";

export const printerStorageKey = "3dev-preview-printer";
export const defaultPrinterId = "bambu-a1";

export const printers: Printer[] = [
  {
    id: "bambu-a1-mini",
    brand: "Bambu Lab",
    name: "A1 mini",
    plate: { x: 180, y: 180 },
    height: 180,
  },
  {
    id: "bambu-a1",
    brand: "Bambu Lab",
    name: "A1",
    plate: { x: 256, y: 256 },
    height: 256,
  },
  {
    id: "bambu-p1s",
    brand: "Bambu Lab",
    name: "P1S",
    plate: { x: 256, y: 256 },
    height: 256,
  },
  {
    id: "bambu-x1c",
    brand: "Bambu Lab",
    name: "X1C",
    plate: { x: 256, y: 256 },
    height: 256,
  },
  {
    id: "bambu-p2s",
    brand: "Bambu Lab",
    name: "P2S",
    plate: { x: 256, y: 256 },
    height: 256,
  },
  {
    id: "bambu-h2s",
    brand: "Bambu Lab",
    name: "H2S",
    plate: { x: 350, y: 320 },
    height: 340,
    usable: { x: 340, y: 320 },
  },
  {
    id: "bambu-h2d",
    brand: "Bambu Lab",
    name: "H2D",
    plate: { x: 350, y: 320 },
    height: 325,
    note: "Área compartilhada dos dois bicos: 300 × 320 mm",
  },
  {
    id: "bambu-h2c",
    brand: "Bambu Lab",
    name: "H2C",
    plate: { x: 330, y: 320 },
    height: 320,
    note: "Área compartilhada dos bicos: 300 × 320 mm",
  },
  {
    id: "creality-ender-3-v3",
    brand: "Creality",
    name: "Ender-3 V3",
    plate: { x: 220, y: 220 },
    height: 250,
  },
  {
    id: "creality-ender-3-v3-se",
    brand: "Creality",
    name: "Ender-3 V3 SE",
    plate: { x: 220, y: 220 },
    height: 250,
  },
  {
    id: "creality-k1",
    brand: "Creality",
    name: "K1",
    plate: { x: 220, y: 220 },
    height: 250,
  },
  {
    id: "creality-k1c",
    brand: "Creality",
    name: "K1C",
    plate: { x: 220, y: 220 },
    height: 250,
  },
  {
    id: "creality-k1-se",
    brand: "Creality",
    name: "K1 SE",
    plate: { x: 220, y: 220 },
    height: 250,
  },
  {
    id: "creality-ender-3-v3-ke",
    brand: "Creality",
    name: "Ender-3 V3 KE",
    plate: { x: 220, y: 220 },
    height: 240,
  },
  {
    id: "creality-k2",
    brand: "Creality",
    name: "K2",
    plate: { x: 260, y: 260 },
    height: 260,
  },
  {
    id: "creality-k1-max",
    brand: "Creality",
    name: "K1 Max",
    plate: { x: 300, y: 300 },
    height: 300,
  },
  {
    id: "creality-k2-pro",
    brand: "Creality",
    name: "K2 Pro",
    plate: { x: 300, y: 300 },
    height: 300,
  },
  {
    id: "creality-ender-3-v3-plus",
    brand: "Creality",
    name: "Ender-3 V3 Plus",
    plate: { x: 300, y: 300 },
    height: 330,
  },
  {
    id: "creality-k2-plus",
    brand: "Creality",
    name: "K2 Plus",
    plate: { x: 350, y: 350 },
    height: 350,
  },
];

const printerBrands = ["Bambu Lab", "Creality"] as const;

export function printersByBrand() {
  return printerBrands.map((brand) => ({
    brand,
    printers: printers.filter((printer) => printer.brand === brand),
  }));
}

export function findPrinter(id: string | null | undefined) {
  return (
    printers.find((printer) => printer.id === id) ??
    printers.find((printer) => printer.id === defaultPrinterId) ??
    printers[0]
  );
}

export function usableFootprint(printer: Printer) {
  return {
    x: printer.usable?.x ?? printer.plate.x,
    y: printer.usable?.y ?? printer.plate.y,
  };
}

export function fitIssues(printer: Printer, size: ModelSize): FitAxis[] {
  const footprint = usableFootprint(printer);
  const issues: FitAxis[] = [];

  if (size.width > footprint.x + 0.05) issues.push("largura");
  if (size.depth > footprint.y + 0.05) issues.push("profundidade");
  if (size.height > printer.height + 0.05) issues.push("altura");

  return issues;
}

export function formatMillimeters(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function fitMessage(issues: FitAxis[]) {
  if (issues.length === 0) return "Cabe na mesa";
  if (issues.length === 1) return `Não cabe na ${issues[0]}`;

  const last = issues[issues.length - 1];
  const rest = issues.slice(0, -1).join(", na ");
  return `Não cabe na ${rest} e na ${last}`;
}

export function printerOptionLabel(printer: Printer) {
  return `${printer.brand} — ${printer.name} — ${printer.plate.x} × ${printer.plate.y} mm`;
}
