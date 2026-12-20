"use client";

import { useEffect, useRef } from "react";
import { useScadSessionContext } from "@/app/_contexts/scad-session-context";
import { syncPreviewContent, type PreviewFrameState } from "@/lib/preview/content";
import { disposeObject } from "@/lib/preview/dispose";
import type { CachedModel } from "@/lib/preview/model-object";
import { mountPreviewStage } from "@/lib/preview/stage";

type PreviewStage = ReturnType<typeof mountPreviewStage>;

export function ModelViewer() {
  const { model, view, printer, updateMetrics } = useScadSessionContext();
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<PreviewStage | null>(null);
  const cacheRef = useRef<CachedModel | null>(null);
  const framedRef = useRef<PreviewFrameState | null>(null);
  const onMetricsRef = useRef(updateMetrics);

  useEffect(() => {
    onMetricsRef.current = updateMetrics;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const stage = mountPreviewStage(container);
    apiRef.current = stage;

    return () => {
      stage.unmount();
      apiRef.current = null;

      if (cacheRef.current) {
        disposeObject(cacheRef.current.object);
        cacheRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    const preview = syncPreviewContent({
      scene: api.scene,
      camera: api.camera,
      controls: api.controls,
      cache: cacheRef,
      model,
      view,
      printer,
      previousFrame: framedRef.current,
    });

    onMetricsRef.current?.(preview.metrics);
    framedRef.current = preview.frame;

    return () => preview.release();
  }, [model, view, printer]);

  return <div ref={containerRef} className="h-full w-full" />;
}
