"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import {
  BarChart,
  FunnelChart,
  HeatmapChart,
  LineChart,
  ScatterChart,
  TreemapChart,
} from "echarts/charts";
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TooltipComponent,
  VisualMapComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsCoreOption, EChartsType } from "echarts/core";

let kayitli = false;
function modulleriKaydet() {
  if (kayitli) return;
  echarts.use([
    BarChart,
    LineChart,
    ScatterChart,
    HeatmapChart,
    TreemapChart,
    FunnelChart,
    TooltipComponent,
    GridComponent,
    LegendComponent,
    VisualMapComponent,
    MarkLineComponent,
    MarkAreaComponent,
    DataZoomComponent,
    CanvasRenderer,
  ]);
  kayitli = true;
}

export type EChartClickEvent = {
  name?: string;
  seriesName?: string;
  dataIndex?: number;
  value?: unknown;
  data?: unknown;
};

/**
 * Ağaç sallama (tree-shaking) destekli, React 19 uyumlu hafif Apache ECharts kapsayıcısı.
 * ResizeObserver ile konteyner değişikliklerine anında uyum sağlar ve tıklama olaylarını
 * birleşik cross-filtering akışına iletir.
 */
export function EChart({
  option,
  height = 300,
  className = "",
  ariaLabel,
  onClick,
}: {
  option: EChartsCoreOption;
  height?: number | string;
  className?: string;
  ariaLabel: string;
  onClick?: (params: EChartClickEvent) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<EChartsType | null>(null);
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    modulleriKaydet();
    const el = containerRef.current;
    if (!el) return;

    const chart = echarts.init(el, undefined, { renderer: "canvas" });
    instanceRef.current = chart;

    const handleClick = (params: unknown) => {
      onClickRef.current?.(params as EChartClickEvent);
    };
    chart.on("click", handleClick);

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.off("click", handleClick);
      chart.dispose();
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = instanceRef.current;
    if (!chart) return;
    chart.setOption(option, { notMerge: true, lazyUpdate: false });
  }, [option]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      style={{ height: typeof height === "number" ? `${height}px` : height }}
      className={`w-full ${className}`}
    />
  );
}
