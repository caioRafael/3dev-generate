"use client";

import Link from "next/link";
import { useScadSessionContext } from "@/app/_contexts/scad-session-context";
import { ParameterActions } from "./parameter-actions";
import { ParameterField } from "./parameter-field";

export function ParameterPanel() {
  const { name, parameters } = useScadSessionContext();

  return (
    <fieldset className="parameters-panel absolute top-4 left-4 z-10 flex max-h-[calc(100%-2rem)] w-80 flex-col gap-4 overflow-y-auto rounded-xl border border-zinc-200 bg-white/95 p-4 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
        >
          Modelos
        </Link>
        <h1 className="text-lg font-semibold">{name}</h1>
      </div>
      <p className="text-sm font-medium">Parâmetros</p>

      {parameters.map((parameter) => (
        <ParameterField key={parameter.name} parameter={parameter} />
      ))}

      <ParameterActions />
    </fieldset>
  );
}
