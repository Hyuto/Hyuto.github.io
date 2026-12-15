"use client";

import dynamic from "next/dynamic";
import { ModelLoader } from "@/components/showcase/model-loader";

const DigitRecognizerDynamic = dynamic(
  () => import("./app").then((mod) => mod.DigitRecognizerApp),
  {
    ssr: false,
    loading: () => (
      <div className="border-border bg-background relative min-h-[380px] rounded-lg border">
        <ModelLoader message="Loading Digit Recognizer" />
      </div>
    ),
  },
);

export function DigitRecognizerLoader() {
  return <DigitRecognizerDynamic />;
}
