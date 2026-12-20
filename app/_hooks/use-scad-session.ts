"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ModelParameter } from "@/lib/models";
import { OpenSCADClient, type ExportFormat } from "@/lib/openscad";
import type { PreviewView } from "@/lib/preview/types";
import {
  defaultPrinterId,
  findPrinter,
  printerStorageKey,
  printersByBrand,
  type ModelSize,
} from "@/lib/printers";
import { composeSource, fileKey, type ParameterValue } from "@/lib/scad-source";
import { vectorizeImage, type TracedImage } from "@/lib/vectorize";

export function useScadSession(code: string, parameters: ModelParameter[]) {
  const hasImageParameter = parameters.some((parameter) => parameter.type === "image");
  const [values, setValues] = useState<Record<string, ParameterValue>>(() =>
    Object.fromEntries(parameters.map((parameter) => [parameter.name, parameter.default])),
  );
  const [model, setModel] = useState<ArrayBuffer | null>(null);
  const [loading, setLoading] = useState(!hasImageParameter);
  const [tracing, setTracing] = useState(false);
  const [hasImage, setHasImage] = useState(false);
  const [traced, setTraced] = useState<TracedImage | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [renderedKey, setRenderedKey] = useState<string | null>(null);
  const [view, setView] = useState<PreviewView>("solid");
  const [printerId, setPrinterId] = useState(defaultPrinterId);
  const [metrics, setMetrics] = useState<ModelSize | null>(null);
  const printer = findPrinter(printerId);
  const clientRef = useRef<OpenSCADClient | null>(null);
  const chainRef = useRef<Promise<void>>(Promise.resolve());
  const imageFileRef = useRef<File | null>(null);
  const tracedRef = useRef<TracedImage | null>(null);
  const tracedKeyRef = useRef<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const traceGeneration = useRef(0);
  const traceFileRef = useRef<(file: File, colors: number) => Promise<TracedImage | null>>(
    async () => null,
  );

  const source = useMemo(
    () => composeSource(code, parameters, values, traced).source,
    [code, parameters, values, traced],
  );
  const valuesKey = JSON.stringify(values);
  const previewStale = renderedKey !== valuesKey;
  const initialPreviewRef = useRef<{ source: string; valuesKey: string } | null>(null);

  if (initialPreviewRef.current === null) {
    initialPreviewRef.current = { source, valuesKey };
  }

  const exportDisabled = loading || tracing || (hasImageParameter && !hasImage);
  const previewDisabled =
    exportDisabled || (!previewStale && !(hasImageParameter && hasImage && !traced));

  function getClient() {
    const openscad = clientRef.current ?? new OpenSCADClient();
    clientRef.current = openscad;
    return openscad;
  }

  function enqueue(task: () => Promise<void>) {
    const run = chainRef.current.then(task, task);
    chainRef.current = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  useEffect(() => {
    const stored = window.localStorage.getItem(printerStorageKey);
    if (stored && printersByBrand().some((group) => group.printers.some((item) => item.id === stored))) {
      setPrinterId(stored);
    }

    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function selectPrinter(id: string) {
    setPrinterId(id);
    window.localStorage.setItem(printerStorageKey, id);
  }

  function updateMetrics(next: ModelSize | null) {
    setMetrics((current) => {
      if (!current || !next) return current === next ? current : next;
      if (
        current.width === next.width &&
        current.depth === next.depth &&
        current.height === next.height
      ) {
        return current;
      }
      return next;
    });
  }

  function publishTrace(next: TracedImage | null) {
    const url = next
      ? URL.createObjectURL(new Blob([next.svg], { type: "image/svg+xml" }))
      : null;

    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = url;
    setPreviewUrl(url);
    tracedRef.current = next;
    setTraced(next);
  }

  useEffect(() => {
    const openscad = getClient();
    let cancelled = false;
    const initialPreview = initialPreviewRef.current;

    if (!hasImageParameter && initialPreview) {
      void enqueue(async () => {
        if (cancelled) return;

        try {
          const result = await getClient().render(initialPreview.source, "3mf");
          if (cancelled) return;

          if (result.success && result.output) {
            setModel(result.output);
            setRenderedKey(initialPreview.valuesKey);
          } else if (!cancelled) {
            setStatus(result.error || "Erro ao renderizar");
          }
        } catch (error) {
          if (!cancelled) {
            setStatus(error instanceof Error ? error.message : "Erro ao renderizar");
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      });
    }

    return () => {
      cancelled = true;
      openscad.terminate();
      clientRef.current = null;
    };
  }, [hasImageParameter]);

  async function traceFile(file: File, colors: number) {
    const key = fileKey(file, colors);
    if (tracedRef.current && tracedKeyRef.current === key) return tracedRef.current;

    const generation = ++traceGeneration.current;
    setTracing(true);

    try {
      const next = await vectorizeImage(file, colors);
      if (generation !== traceGeneration.current) return tracedRef.current;

      tracedKeyRef.current = key;
      publishTrace(next);
      return next;
    } finally {
      if (generation === traceGeneration.current) setTracing(false);
    }
  }

  traceFileRef.current = traceFile;

  useEffect(() => {
    if (!hasImageParameter || !hasImage) return;

    const file = imageFileRef.current;
    if (!file) return;

    const colors = Number(values.cores ?? 6);
    if (tracedKeyRef.current === fileKey(file, colors)) return;

    let cancelled = false;

    void enqueue(async () => {
      if (cancelled) return;

      try {
        await traceFileRef.current(file, colors);
        if (!cancelled) setStatus(null);
      } catch (error) {
        if (!cancelled) {
          setStatus(error instanceof Error ? error.message : "Não foi possível vetorizar a imagem.");
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hasImage, hasImageParameter, values.cores]);

  function updateValue(name: string, value: ParameterValue) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function filesFor(snapshot: Record<string, ParameterValue>) {
    const file = imageFileRef.current;

    if (!hasImageParameter) {
      return { tracedImage: null as TracedImage | null };
    }

    if (!file) {
      throw new Error("Envie uma imagem antes de visualizar.");
    }

    const colors = Number(snapshot.cores ?? 6);
    const next = await traceFile(file, colors);

    if (!next) {
      throw new Error("Envie uma imagem antes de visualizar.");
    }

    return { tracedImage: next };
  }

  function handleImage(file: File) {
    imageFileRef.current = file;
    tracedKeyRef.current = null;
    publishTrace(null);
    setHasImage(true);
    setStatus(null);
    void handlePreview();
  }

  async function handlePreview() {
    const file = imageFileRef.current;

    if (hasImageParameter) {
      if (!file) return;
      const colors = Number(values.cores ?? 6);
      const traceStale = tracedKeyRef.current !== fileKey(file, colors);
      if (!previewStale && !traceStale) return;
    } else if (!previewStale) {
      return;
    }

    const snapshot = values;
    const nextKey = JSON.stringify(snapshot);

    await enqueue(async () => {
      if (!hasImageParameter && renderedKey === nextKey) return;

      setLoading(true);
      setStatus(null);

      try {
        const image = await filesFor(snapshot);
        const nextModel = composeSource(code, parameters, snapshot, image.tracedImage);
        const result = await getClient().render(nextModel.source, "3mf", nextModel.files);

        if (!result.success || !result.output) {
          throw new Error(result.error || "Erro ao renderizar");
        }

        setModel(result.output);
        setRenderedKey(nextKey);
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Erro ao renderizar");
      } finally {
        setLoading(false);
      }
    });
  }

  async function handleExport(format: ExportFormat) {
    const snapshot = values;

    await enqueue(async () => {
      setLoading(true);
      setStatus(null);

      try {
        const image = await filesFor(snapshot);
        const nextModel = composeSource(code, parameters, snapshot, image.tracedImage);
        const result = await getClient().render(nextModel.source, format, nextModel.files);

        if (!result.success || !result.output) {
          throw new Error(result.error || "Erro ao exportar");
        }

        const mimeType = format === "3mf" ? "model/3mf" : "model/stl";
        const blob = new Blob([result.output], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `modelo.${format}`;
        link.click();

        URL.revokeObjectURL(url);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Erro ao exportar";
        setStatus(
          message === "Envie uma imagem antes de visualizar."
            ? "Envie uma imagem antes de exportar."
            : message,
        );
      } finally {
        setLoading(false);
      }
    });
  }

  return {
    values,
    updateValue,
    model,
    loading,
    tracing,
    hasImage,
    hasImageParameter,
    previewUrl,
    status,
    previewDisabled,
    exportDisabled,
    handleImage,
    handlePreview,
    handleExport,
    view,
    setView,
    printer,
    metrics,
    selectPrinter,
    updateMetrics,
  };
}
