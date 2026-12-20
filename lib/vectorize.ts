import ImageTracer from "imagetracerjs";

const MAX_EDGE = 480;
const ALPHA_CUTOFF = 128;
const SVG_DPI = 96;

export interface TracedImage {
  svg: string;
  width: number;
  height: number;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface PaletteColor extends Rgb {
  a: number;
}

const SENTINEL_CANDIDATES: Rgb[] = [
  { r: 255, g: 0, b: 255 },
  { r: 0, g: 255, b: 0 },
  { r: 255, g: 255, b: 0 },
  { r: 0, g: 255, b: 255 },
  { r: 255, g: 0, b: 0 },
  { r: 0, g: 0, b: 255 },
  { r: 255, g: 128, b: 0 },
  { r: 0, g: 0, b: 0 },
  { r: 255, g: 255, b: 255 },
];

function colorDistance(a: Rgb, b: Rgb) {
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
}

function isSvgFile(file: File) {
  return file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
}

function readSvgSize(svg: string) {
  const viewBox = svg.match(/viewBox=["']([^"']+)["']/i);

  if (viewBox) {
    const parts = viewBox[1].trim().split(/[\s,]+/).map(Number);

    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { width: parts[2], height: parts[3] };
    }
  }

  const width = svg.match(/\bwidth=["']([\d.]+)/i);
  const height = svg.match(/\bheight=["']([\d.]+)/i);
  const parsedWidth = width ? Number(width[1]) : NaN;
  const parsedHeight = height ? Number(height[1]) : NaN;

  if (parsedWidth > 0 && parsedHeight > 0) {
    return { width: parsedWidth, height: parsedHeight };
  }

  throw new Error("O SVG não informa largura e altura.");
}

function pickSentinel(data: Uint8ClampedArray): Rgb {
  const step = Math.max(4, Math.floor(data.length / 4 / 3000) * 4);
  let best = SENTINEL_CANDIDATES[0];
  let bestScore = -1;

  for (const candidate of SENTINEL_CANDIDATES) {
    let nearest = Infinity;

    for (let index = 0; index < data.length; index += step) {
      if (data[index + 3] < ALPHA_CUTOFF) continue;

      nearest = Math.min(
        nearest,
        colorDistance(candidate, {
          r: data[index],
          g: data[index + 1],
          b: data[index + 2],
        }),
      );
    }

    if (nearest === Infinity) return candidate;

    if (nearest > bestScore) {
      bestScore = nearest;
      best = candidate;
    }
  }

  return best;
}

function samplePalette(data: Uint8ClampedArray, width: number, height: number, count: number) {
  const opaque: PaletteColor[] = [];
  const stride = Math.max(1, Math.floor(Math.sqrt((width * height) / 2000)));

  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      const index = (y * width + x) * 4;
      if (data[index + 3] < ALPHA_CUTOFF) continue;

      opaque.push({
        r: data[index],
        g: data[index + 1],
        b: data[index + 2],
        a: 255,
      });
    }
  }

  if (opaque.length === 0) return [];

  const chosen: PaletteColor[] = [opaque[0]];

  while (chosen.length < count && chosen.length < opaque.length) {
    let best = opaque[0];
    let bestDistance = -1;

    for (const color of opaque) {
      let nearest = Infinity;

      for (const picked of chosen) {
        nearest = Math.min(nearest, colorDistance(color, picked));
      }

      if (nearest > bestDistance) {
        bestDistance = nearest;
        best = color;
      }
    }

    if (bestDistance === 0) break;
    chosen.push(best);
  }

  return chosen;
}

function stripFill(svg: string, color: Rgb) {
  const fill = `fill="rgb(${color.r},${color.g},${color.b})"`;

  return svg.replace(/<path\b[^>]*\/>/g, (tag) => (tag.includes(fill) ? "" : tag));
}

function cleanSvg(svg: string, width: number, height: number) {
  const withoutTracerAttrs = svg
    .replace(/\sdesc="[^"]*"/g, "")
    .replace(/\sstroke="[^"]*"/g, "")
    .replace(/\sstroke-width="[^"]*"/g, "")
    .replace(/\sopacity="[^"]*"/g, "");

  if (/viewBox=/i.test(withoutTracerAttrs)) return withoutTracerAttrs;

  return withoutTracerAttrs.replace("<svg ", `<svg viewBox="0 0 ${width} ${height}" `);
}

async function rasterToImageData(file: File) {
  let bitmap: ImageBitmap;

  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Este formato de imagem não é suportado pelo navegador.");
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    bitmap.close();
    throw new Error("Não foi possível ler a imagem.");
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return context.getImageData(0, 0, width, height);
}

function traceImageData(image: ImageData, colors: number): TracedImage {
  const data = new Uint8ClampedArray(image.data);
  const transparent = data.some((_, index) => index % 4 === 3 && data[index] < ALPHA_CUTOFF);
  const palette = samplePalette(data, image.width, image.height, colors);

  if (palette.length === 0) {
    throw new Error("A imagem não tem área visível para gerar o sólido.");
  }

  let sentinel: Rgb | null = null;

  if (transparent) {
    sentinel = pickSentinel(data);
    palette.push({ ...sentinel, a: 255 });

    for (let index = 0; index < data.length; index += 4) {
      if (data[index + 3] >= ALPHA_CUTOFF) continue;
      data[index] = sentinel.r;
      data[index + 1] = sentinel.g;
      data[index + 2] = sentinel.b;
      data[index + 3] = 255;
    }
  }

  const traced = ImageTracer.imagedataToSVG(
    { width: image.width, height: image.height, data },
    {
      pal: palette,
      numberofcolors: palette.length,
      colorquantcycles: 3,
      ltres: 1,
      qtres: 1,
      pathomit: 8,
      strokewidth: 0,
      linefilter: true,
      scale: 1,
      roundcoords: 1,
      viewbox: false,
      desc: false,
      layering: 0,
    },
  );

  const withoutBackground = sentinel ? stripFill(traced, sentinel) : traced;
  const svg = cleanSvg(withoutBackground, image.width, image.height);

  if (!/<path\b/i.test(svg)) {
    throw new Error("A imagem não tem área visível para gerar o sólido.");
  }

  return { svg, width: image.width, height: image.height };
}

function extrusionScale(svgWidth: number, largura: number) {
  const importedWidth = svgWidth * (25.4 / SVG_DPI);

  if (!(importedWidth > 0) || !(largura > 0)) return 1;

  return largura / importedWidth;
}

interface SvgLayer {
  hex: string;
  path: string;
  content: string;
}

function colorToHex(fill: string) {
  const rgb = fill.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);

  if (rgb) {
    const hex = [rgb[1], rgb[2], rgb[3]]
      .map((channel) => Number(channel).toString(16).padStart(2, "0"))
      .join("");
    return `#${hex}`;
  }

  const hex = fill.match(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) return hex[0];

  if (/^[a-z]+$/i.test(fill)) return fill;

  return "#888888";
}

function splitLayers(svg: string, width: number, height: number): SvgLayer[] | null {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");

  if (doc.querySelector("parsererror")) return null;
  if (doc.querySelector("rect, circle, ellipse, polygon, polyline, line, use, text, image")) {
    return null;
  }
  if ([...doc.querySelectorAll("[transform]")].some((element) => element.tagName.toLowerCase() !== "svg")) {
    return null;
  }

  const groups = new Map<string, string[]>();

  for (const path of doc.querySelectorAll("path")) {
    const fill = path.getAttribute("fill");
    const d = path.getAttribute("d");
    if (!fill || fill === "none" || fill.startsWith("url(") || !d) continue;

    const paths = groups.get(fill) ?? [];
    paths.push(d);
    groups.set(fill, paths);
  }

  if (groups.size === 0) return null;

  return [...groups.entries()].map(([fill, paths], index) => ({
    hex: colorToHex(fill),
    path: `imagem-${index}.svg`,
    content: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
${paths.map((d) => `<path fill="${fill}" d="${d}"/>`).join("\n")}
</svg>`,
  }));
}

export interface ExtrusionBuild {
  scad: string;
  files: { path: string; content: string }[];
}

export function buildExtrusion(
  traced: TracedImage,
  largura: number,
  options?: { asModule?: boolean },
): ExtrusionBuild {
  const pxToMm = 25.4 / SVG_DPI;
  const escala = extrusionScale(traced.width, largura).toFixed(6);
  const larguraSvg = (traced.width * pxToMm).toFixed(6);
  const alturaSvg = (traced.height * pxToMm).toFixed(6);
  const alturaDesenho = ((largura * traced.height) / traced.width).toFixed(6);
  const layers = splitLayers(traced.svg, traced.width, traced.height);
  const placed = (body: string) => `scale([${escala}, ${escala}, 1])
  translate([-${larguraSvg} / 2, -${alturaSvg} / 2, 0])
${body}`;

  const shape = !layers
    ? {
        files: [{ path: "imagem.svg", content: traced.svg }],
        geometry: placed(`    linear_extrude(espessura)
      import("imagem.svg", dpi=${SVG_DPI});
`),
      }
    : {
        files: layers.map(({ path, content }) => ({ path, content })),
        geometry: placed(`    union() {
${layers
  .map(
    (layer) => `      color("${layer.hex}")
        linear_extrude(espessura)
          import("${layer.path}", dpi=${SVG_DPI});`,
  )
  .join("\n")}
    }
`),
      };

  const assignments = `escala = ${escala};
altura_desenho = ${alturaDesenho};
`;
  const scad = options?.asModule
    ? `${assignments}module desenho() {\n${shape.geometry}}\n`
    : `${assignments}${shape.geometry}`;

  return { files: shape.files, scad };
}

export async function vectorizeImage(file: File, colors: number): Promise<TracedImage> {
  const colorCount = Math.min(16, Math.max(2, Math.round(colors) || 6));

  if (isSvgFile(file)) {
    const svg = (await file.text()).replace(/^\uFEFF/, "");

    if (!/<svg[\s>]/i.test(svg)) {
      throw new Error("O arquivo SVG não é válido.");
    }

    const size = readSvgSize(svg);
    return { svg, ...size };
  }

  const image = await rasterToImageData(file);
  return traceImageData(image, colorCount);
}
