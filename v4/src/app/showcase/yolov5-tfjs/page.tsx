import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { YoloV5Loader } from "@/features/showcase/yolov5-tfjs/loader";
import { getShowcase } from "@/lib/content";
import { buildShowcaseMetadata } from "@/lib/showcase-metadata";

const showcase = getShowcase("yolov5-tfjs");

export const metadata: Metadata = buildShowcaseMetadata(showcase);

export default function YoloV5Page() {
  return (
    <ShowcaseShell
      title={showcase.title}
      intro={showcase.description}
      sourceHref="https://github.com/Hyuto/Hyuto.github.io/tree/master/v4/src/features/showcase/yolov5-tfjs"
    >
      <YoloV5Loader />
    </ShowcaseShell>
  );
}
