"use client";

import dynamic from "next/dynamic";
import { ModelLoader } from "@/components/showcase/model-loader";

const YoloV5Dynamic = dynamic(() => import("./app").then((mod) => mod.YoloV5App), {
  ssr: false,
  loading: () => (
    <div className="border-border bg-background relative min-h-[340px] rounded-lg border">
      <ModelLoader message="Loading YOLOv5 Object Detection" />
    </div>
  ),
});

export function YoloV5Loader() {
  return <YoloV5Dynamic />;
}
