"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useScadSession } from "@/app/_hooks/use-scad-session";
import type { ModelParameter } from "@/lib/models";

export interface ScadSessionContextValue extends ReturnType<typeof useScadSession> {
  name: string;
  code: string;
  parameters: ModelParameter[];
}

interface ScadSessionProviderProps {
  name: string;
  code: string;
  parameters: ModelParameter[];
  children: ReactNode;
}

const ScadSessionContext = createContext<ScadSessionContextValue | null>(null);

export function ScadSessionProvider({ name, code, parameters, children }: ScadSessionProviderProps) {
  const session = useScadSession(code, parameters);

  return (
    <ScadSessionContext.Provider value={{ name, code, parameters, ...session }}>
      {children}
    </ScadSessionContext.Provider>
  );
}

export function useScadSessionContext() {
  const session = useContext(ScadSessionContext);

  if (!session) {
    throw new Error("useScadSessionContext deve ser usado dentro de ScadSessionProvider.");
  }

  return session;
}
