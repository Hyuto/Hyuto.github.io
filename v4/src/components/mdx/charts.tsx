"use client";

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { useTheme } from "next-themes";
import { useMemo } from "react";
import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const PIE_DATA = {
  labels: ["Bukan Hoax", "Hoax"],
  datasets: [
    {
      label: "Frekuensi",
      data: [765, 3463],
      backgroundColor: ["#0db7c5", "#d03850"],
      borderWidth: 0,
    },
  ],
};

const BAR_LABELS = [
  "(2015, 7)",
  "(2015, 9)",
  "(2015, 10)",
  "(2015, 11)",
  "(2015, 12)",
  "(2016, 1)",
  "(2016, 2)",
  "(2016, 3)",
  "(2016, 4)",
  "(2016, 5)",
  "(2016, 6)",
  "(2016, 7)",
  "(2016, 8)",
  "(2016, 9)",
  "(2016, 10)",
  "(2016, 11)",
  "(2016, 12)",
  "(2017, 1)",
  "(2017, 2)",
  "(2017, 3)",
  "(2017, 4)",
  "(2017, 5)",
  "(2017, 6)",
  "(2017, 7)",
  "(2017, 8)",
  "(2017, 9)",
  "(2017, 10)",
  "(2017, 11)",
  "(2017, 12)",
  "(2018, 1)",
  "(2018, 2)",
  "(2018, 3)",
  "(2018, 4)",
  "(2018, 5)",
  "(2018, 6)",
  "(2018, 7)",
  "(2018, 8)",
  "(2018, 9)",
  "(2018, 10)",
  "(2018, 11)",
  "(2018, 12)",
  "(2019, 1)",
  "(2019, 2)",
  "(2019, 3)",
  "(2019, 4)",
  "(2019, 5)",
  "(2019, 6)",
  "(2019, 7)",
  "(2019, 8)",
  "(2019, 9)",
  "(2019, 10)",
  "(2019, 11)",
  "(2019, 12)",
  "(2020, 1)",
  "(2020, 2)",
  "(2020, 3)",
  "(2020, 4)",
  "(2020, 5)",
  "(2020, 6)",
  "(2020, 7)",
  "(2020, 8)",
];

const BAR_DATA = {
  labels: BAR_LABELS,
  datasets: [
    {
      label: "Bukan Hoax",
      data: [
        null,
        1,
        4,
        2,
        3,
        4,
        1,
        2,
        5,
        1,
        4,
        9,
        6,
        1,
        3,
        22,
        19,
        24,
        12,
        13,
        12,
        9,
        3,
        9,
        12,
        15,
        28,
        33,
        24,
        43,
        38,
        53,
        39,
        26,
        25,
        40,
        43,
        35,
        32,
        5,
        9,
        3,
        7,
        7,
        18,
        10,
        1,
        2,
        3,
        10,
        3,
        null,
        3,
        null,
        4,
        13,
        2,
        2,
        1,
        null,
        7,
      ],
      backgroundColor: "#0db7c5",
    },
    {
      label: "Hoax",
      data: [
        1, 7, 13, 7, 8, 10, 13, 11, 4, 9, 10, 16, 5, 6, 11, 40, 48, 38, 47, 20, 18, 25, 10, 7, 10,
        43, 60, 79, 55, 55, 48, 63, 70, 63, 48, 64, 74, 92, 48, 21, 34, 60, 71, 72, 80, 68, 49, 111,
        66, 93, 97, 80, 104, 111, 83, 185, 148, 177, 145, 192, 160,
      ],
      backgroundColor: "#d03850",
    },
  ],
};

function useChartThemeColors() {
  const { resolvedTheme } = useTheme();
  return useMemo(() => {
    const isDark = resolvedTheme === "dark";
    if (typeof window !== "undefined") {
      const styles = getComputedStyle(document.documentElement);
      const heading = styles.getPropertyValue("--heading").trim();
      const foreground = styles.getPropertyValue("--foreground").trim();
      const mutedForeground = styles.getPropertyValue("--muted-foreground").trim();
      const border = styles.getPropertyValue("--border").trim();
      if (heading && foreground && mutedForeground && border) {
        return { heading, foreground, mutedForeground, border };
      }
    }
    return isDark
      ? {
          heading: "#f0f4f8",
          foreground: "#d6dde6",
          mutedForeground: "#9aa6b2",
          border: "#2a3441",
        }
      : {
          heading: "#1a202c",
          foreground: "#2e353f",
          mutedForeground: "#4f5969",
          border: "#d1dce5",
        };
  }, [resolvedTheme]);
}

export function PieChart() {
  const colors = useChartThemeColors();

  const options = useMemo<ChartOptions<"pie">>(
    () => ({
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "Frekuensi per Kelasnya",
          color: colors.heading,
          font: { size: 18 },
        },
        legend: {
          labels: { color: colors.foreground },
        },
      },
    }),
    [colors],
  );

  return (
    <div className="not-prose border-border bg-background my-8 h-[380px] w-full rounded-md border p-4">
      <Pie data={PIE_DATA} options={options} aria-label="Frekuensi per Kelasnya pie chart" />
    </div>
  );
}

export function BarChart() {
  const colors = useChartThemeColors();

  const options = useMemo<ChartOptions<"bar">>(
    () => ({
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "Sebaran Hoax per Waktu",
          color: colors.heading,
          font: { size: 18 },
        },
        legend: {
          labels: { color: colors.foreground },
        },
      },
      scales: {
        x: {
          stacked: true,
          ticks: {
            color: colors.mutedForeground,
            maxRotation: 90,
            minRotation: 90,
          },
          title: {
            display: true,
            text: "(Tahun, Bulan)",
            color: colors.foreground,
            font: { size: 14 },
          },
          grid: { display: false },
        },
        y: {
          stacked: true,
          ticks: { color: colors.mutedForeground },
          grid: { color: colors.border },
        },
      },
    }),
    [colors],
  );

  return (
    <div className="not-prose border-border bg-background my-8 h-[420px] w-full rounded-md border p-4">
      <Bar data={BAR_DATA} options={options} aria-label="Sebaran Hoax per Waktu bar chart" />
    </div>
  );
}
