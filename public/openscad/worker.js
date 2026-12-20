import OpenSCAD from "./openscad.js";

let openscadInstance = null;
let fontsReady = false;
let librariesReady = false;
const messages = [];

const fontsConf = `<?xml version="1.0"?>
<fontconfig>
  <dir>/fonts</dir>
  <cachedir>/tmp/fontconfig</cachedir>
</fontconfig>
`;

function mkdirp(openscad, path) {
  const parts = path.split("/").filter(Boolean);
  let current = "";

  for (const part of parts) {
    current += `/${part}`;

    try {
      openscad.FS.mkdir(current);
    } catch {}
  }
}

async function installFonts(openscad) {
  if (fontsReady) return;

  const response = await fetch(new URL("./fonts/Roboto-Regular.ttf", import.meta.url));

  if (!response.ok) {
    throw new Error("Não foi possível carregar a fonte Roboto");
  }

  mkdirp(openscad, "/etc/fonts");
  mkdirp(openscad, "/fonts");
  mkdirp(openscad, "/tmp/fontconfig");
  openscad.FS.writeFile("/etc/fonts/fonts.conf", fontsConf);
  openscad.FS.writeFile("/fonts/Roboto-Regular.ttf", new Uint8Array(await response.arrayBuffer()));

  openscad.ENV.FONTCONFIG_FILE = "/etc/fonts/fonts.conf";
  openscad.ENV.FONTCONFIG_PATH = "/etc/fonts";
  fontsReady = true;
}

async function fetchLibraryFile(path) {
  const response = await fetch(new URL(path, import.meta.url));

  if (!response.ok) {
    throw new Error(`Não foi possível carregar ${path}`);
  }

  return response;
}

async function installLibraries(openscad) {
  if (librariesReady) return;

  const indexResponse = await fetchLibraryFile("./libraries/BOSL2/index.json");
  const index = await indexResponse.json();
  const files = Array.isArray(index.files) ? index.files : [];

  if (files.length === 0) {
    throw new Error("Índice da biblioteca BOSL2 está vazio");
  }

  mkdirp(openscad, "/libraries/BOSL2");
  mkdirp(openscad, "/BOSL2");

  await Promise.all(
    files.map(async (name) => {
      if (typeof name !== "string" || !name.endsWith(".scad") || name.includes("/") || name.includes("\\")) {
        throw new Error("Arquivo inválido na biblioteca BOSL2");
      }

      const response = await fetchLibraryFile(`./libraries/BOSL2/${name}`);
      const content = await response.text();

      openscad.FS.writeFile(`/libraries/BOSL2/${name}`, content);
      openscad.FS.writeFile(`/BOSL2/${name}`, content);
    }),
  );

  openscad.ENV.OPENSCADPATH = "/libraries";
  librariesReady = true;
}

async function getOpenSCAD() {
  if (!openscadInstance) {
    openscadInstance = await OpenSCAD({
      noInitialRun: true,
      // callMain encerra o processo. Sem isso o runtime aborta e o
      // próximo preview lança "program has already aborted!".
      noExitRuntime: true,
      print: (message) => {
        messages.push(message);
        console.log("[OpenSCAD]", message);
      },
      printErr: (message) => {
        messages.push(message);
        console.error("[OpenSCAD]", message);
      },
    });

    await installFonts(openscadInstance);
    await installLibraries(openscadInstance);
  }

  return openscadInstance;
}

function safePath(path) {
  const name = String(path).split("/").filter(Boolean).pop();

  if (!name || name === "." || name === ".." || name.includes("\\")) {
    throw new Error("Arquivo inválido");
  }

  return `/${name}`;
}

async function exportModel(openscad, code, format, files = []) {
  const inputFile = "/input.scad";
  const outputFile = `/output.${format}`;
  const written = [];

  try {
    // Remove arquivos de execuções anteriores.
    try {
      openscad.FS.unlink(inputFile);
      openscad.FS.unlink(outputFile);
    } catch {}

    for (const file of files) {
      const path = safePath(file.path);

      try {
        openscad.FS.unlink(path);
      } catch {}

      openscad.FS.writeFile(path, file.content);
      written.push(path);
    }

    openscad.FS.writeFile(inputFile, code);
    messages.length = 0;

    const args = [inputFile, "--enable=manifold", "-o", outputFile];

    if (format === "3mf") {
      args.push(
        "-O",
        "export-3mf/material-type=color",
        "-O",
        "export-3mf/color-mode=model",
      );
    }

    const status = openscad.callMain(args);

    if (status !== 0) {
      const errorLine = messages.find((message) => message.includes("ERROR:"));
      throw new Error(errorLine || `OpenSCAD saiu com status ${status}`);
    }

    const output = openscad.FS.readFile(outputFile);

    return output.slice().buffer;
  } finally {
    try {
      openscad.FS.unlink(inputFile);
      openscad.FS.unlink(outputFile);
    } catch {}

    for (const path of written) {
      try {
        openscad.FS.unlink(path);
      } catch {}
    }
  }
}

self.onmessage = async (event) => {
  const { code, format, files } = event.data;

  try {
    const openscad = await getOpenSCAD();
    const output = await exportModel(openscad, code, format, files);

    self.postMessage({ success: true, output, format }, [output]);
  } catch (error) {
    self.postMessage({
      success: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
