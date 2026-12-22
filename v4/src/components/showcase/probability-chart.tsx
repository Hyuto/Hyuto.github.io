"use client";

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { useChartTheme } from "@/components/ui/use-chart-theme";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface ProbabilityChartProps {
  labels: readonly string[];
  values: readonly number[];
  datasetLabel?: string;
  heightClassName?: string;
}

export function ProbabilityChart({
  labels,
  values,
  datasetLabel = "Probability",
  heightClassName = "h-[280px]",
}: ProbabilityChartProps) {
  const colors = useChartTheme();

  const data = useMemo(
    () => ({
      labels: [...labels],
      datasets: [
        {
          label: datasetLabel,
          data: [...values],
          backgroundColor: colors.primary,
          borderRadius: 4,
          barPercentage: 0.75,
        },
      ],
    }),
    [labels, values, datasetLabel, colors.primary],
  );

  const options = useMemo<ChartOptions<"bar">>(
    () => ({
      maintainAspectRatio: false,
      responsive: true,
      indexAxis: "y",
      plugins: {
        legend: {
          display: true,
          labels: { color: colors.foreground },
        },
      },
      scales: {
        x: {
          min: 0,
          max: 1,
          ticks: { color: colors.mutedForeground },
          grid: { color: colors.border },
        },
        y: {
          ticks: { color: colors.foreground },
          grid: { display: false },
        },
      },
    }),
    [colors],
  );

  return (
    <div
      className={`border-border bg-background relative w-full min-w-0 rounded-md border p-3 ${heightClassName}`}
    >
      <Bar data={data} options={options} aria-label={`${datasetLabel} bar chart`} />
    </div>
  );
}
