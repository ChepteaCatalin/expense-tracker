"use client";

import { escapeHtml, textStyle, tooltipZIndexCss } from "@/lib/echarts";
import type { TransactionCategoriesChartData } from "@/types/transaction";
import { readableCurrency } from "@/utils/currency";
import EChart from "@/components/EChart";
import { useTheme } from "next-themes";
import type { DefaultLabelFormatterCallbackParams } from "echarts";

export default function TransactionCategoriesChart({
  data,
  currency,
}: {
  data: TransactionCategoriesChartData;
  currency: string;
}) {
  const { resolvedTheme } = useTheme();

  const sum = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="h-62.5 lg:h-75">
      <EChart
        style={{ height: "100%" }}
        theme={resolvedTheme}
        option={{
          textStyle,
          backgroundColor: "transparent",
          title: {
            text: `${readableCurrency(sum)} ${currency}`,
            left: "center",
            top: "center",
            textStyle: {
              fontSize: 18,
              fontWeight: 700,
            },
          },
          tooltip: {
            trigger: "item",
            position: "inside",
            confine: true,
            formatter: (params: DefaultLabelFormatterCallbackParams) =>
              `${params.marker} <b>${escapeHtml(params.name)}:</b> ${readableCurrency(Number(params.value))} ${escapeHtml(currency)} (${params.percent}%)`,
            extraCssText: `white-space: normal; ${tooltipZIndexCss}`,
          },
          series: [
            {
              name: "Category",
              type: "pie",
              radius: [innerRadius(sum), "95%"],
              itemStyle: {
                borderColor:
                  resolvedTheme === "dark"
                    ? "rgb(227, 227, 227)"
                    : "rgb(133, 133, 133)",
                borderWidth: 1,
              },
              color: data.map((item) => item.color),
              label: { show: false },
              data: data.map((item) => ({ ...item, value: item.value })),
            },
          ],
        }}
      />
    </div>
  );
}

function innerRadius(value: number) {
  if (value >= 1_000_000) return "65%";
  if (value >= 100_000) return "60%";
  return "55%";
}
