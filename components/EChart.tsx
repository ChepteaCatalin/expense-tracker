"use client";

import dynamic from "next/dynamic";
import type { EChartsReactProps } from "echarts-for-react/lib/types";

// ECharts is by far the largest dependency of the pages that draw charts and
// it only draws in the browser (to a canvas). Loading it on its own keeps it
// out of the JavaScript those pages need before they can respond to input, and
// off the server altogether.
const EChartCore = dynamic(() => import("./EChartCore"), { ssr: false });

export default function EChart(props: Omit<EChartsReactProps, "echarts">) {
  return <EChartCore {...props} />;
}
