"use client";

import { useScadSessionContext } from "@/app/_contexts/scad-session-context";
import { Button } from "./ui/button";

export function ParameterActions() {
  const {
    hasImage,
    hasImageParameter,
    status,
    loading,
    tracing,
    previewDisabled,
    exportDisabled,
    handlePreview,
    handleExport,
  } = useScadSessionContext();

  return (
    <div className="flex flex-col gap-2 pt-2">
      {hasImageParameter && !hasImage ? (
        <p className="text-sm text-zinc-500">Envie uma imagem antes de visualizar.</p>
      ) : null}
      {status ? <p className="text-sm text-red-600 dark:text-red-400">{status}</p> : null}
      <Button onClick={() => void handlePreview()} disabled={previewDisabled}>
        {tracing ? "Vetorizando..." : loading ? "Processando..." : "Visualizar"}
      </Button>
      <Button variant="outline" onClick={() => void handleExport("stl")} disabled={exportDisabled}>
        Exportar STL
      </Button>
      <Button variant="outline" onClick={() => void handleExport("3mf")} disabled={exportDisabled}>
        Exportar 3MF
      </Button>
    </div>
  );
}
