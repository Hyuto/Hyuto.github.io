"use client";

import dynamic from "next/dynamic";
import { ModelLoader } from "@/components/showcase/model-loader";

const SentimentDetectorDynamic = dynamic(
  () => import("./app").then((mod) => mod.SentimentDetectorApp),
  {
    ssr: false,
    loading: () => (
      <div className="border-border bg-background relative min-h-[340px] rounded-lg border">
        <ModelLoader message="Loading Sentiment Detector" />
      </div>
    ),
  },
);

export function SentimentDetectorLoader() {
  return <SentimentDetectorDynamic />;
}
