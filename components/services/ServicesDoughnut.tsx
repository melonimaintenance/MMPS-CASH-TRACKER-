"use client";

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { fmt } from "@/lib/utils/currency";
import type { CategoryBreakdownEntry } from "@/lib/utils/dashboard-calc";

ChartJS.register(ArcElement, Tooltip, Legend);

export function ServicesDoughnut({ services }: { services: CategoryBreakdownEntry[] }) {
  const totalIncome = services.reduce((a, s) => a + s.income, 0);

  const data = {
    labels: services.map((s) => s.label),
    datasets: [
      {
        data: services.map((s) => s.income),
        backgroundColor: services.map((s) => `${s.color}cc`),
        borderColor: services.map((s) => s.color),
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  return (
    <div className="h-[240px]">
      <Doughnut
        data={data}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          cutout: "62%",
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: "#7FA8D4", font: { size: 10 }, boxWidth: 10, padding: 12 },
            },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const pct = totalIncome > 0 ? Math.round(((ctx.raw as number) / totalIncome) * 100) : 0;
                  return ` ${fmt(ctx.raw as number)} (${pct}%)`;
                },
              },
              backgroundColor: "#1E3352",
              borderColor: "#2E4D7A",
              borderWidth: 1,
              titleColor: "#F0EAD6",
              bodyColor: "#F0EAD6",
            },
          },
        }}
      />
    </div>
  );
}
