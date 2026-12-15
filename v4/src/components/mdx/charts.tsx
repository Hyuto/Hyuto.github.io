"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

const LazyPieChart = dynamic(() => import("./charts-impl").then((mod) => mod.PieChartImpl), {
  ssr: false,
  loading: () => (
    <div className="text-muted-foreground flex size-full items-center justify-center font-sans text-sm">
      Loading chart...
    </div>
  ),
});

const LazyBarChart = dynamic(() => import("./charts-impl").then((mod) => mod.BarChartImpl), {
  ssr: false,
  loading: () => (
    <div className="text-muted-foreground flex size-full items-center justify-center font-sans text-sm">
      Loading chart...
    </div>
  ),
});

function DeferredChartFrame({
  heightClassName,
  children,
}: {
  heightClassName: string;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = containerRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={containerRef}
      data-mdx-chart=""
      className={`not-prose border-border bg-background my-8 w-full rounded-md border p-4 ${heightClassName}`}
    >
      {visible ? children : null}
    </div>
  );
}

export function PieChart() {
  return (
    <DeferredChartFrame heightClassName="h-[380px]">
      <LazyPieChart />
    </DeferredChartFrame>
  );
}

export function BarChart() {
  return (
    <DeferredChartFrame heightClassName="h-[420px]">
      <LazyBarChart />
    </DeferredChartFrame>
  );
}
