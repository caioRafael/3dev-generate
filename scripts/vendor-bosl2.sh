#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-v2.0.791}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/public/openscad/libraries/BOSL2"
TMP="$(mktemp -d)"

cleanup() {
  rm -rf "$TMP"
}
trap cleanup EXIT

echo "Baixando BOSL2 $VERSION..."
curl -fsSL "https://github.com/BelfrySCAD/BOSL2/archive/refs/tags/${VERSION}.zip" -o "$TMP/bosl2.zip"
unzip -q "$TMP/bosl2.zip" -d "$TMP"

SRC="$(find "$TMP" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
if [[ -z "$SRC" || ! -f "$SRC/std.scad" ]]; then
  echo "Arquivo BOSL2 inválido: std.scad não encontrado" >&2
  exit 1
fi

rm -rf "$DEST"
mkdir -p "$DEST"

cp "$SRC"/*.scad "$DEST/"
cp "$SRC/LICENSE" "$DEST/"

python3 - "$DEST" "$VERSION" <<'PY'
import json
import sys
from pathlib import Path

dest = Path(sys.argv[1])
version = sys.argv[2]
files = sorted(path.name for path in dest.glob("*.scad"))
index = {
    "name": "BOSL2",
    "version": version,
    "files": files,
}
(dest / "index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf8")
print(f"Vendorizado BOSL2 {version}: {len(files)} arquivos .scad")
PY
