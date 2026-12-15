import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { siteConfig } from "@/config/site";
import { YoloV5Loader } from "@/features/showcase/yolov5-tfjs/loader";

const TITLE = "Object Detection using YOLOv5";
const DESCRIPTION = "Object Detection Application using YOLOv5 and Tensorflow.js";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/showcase/yolov5-tfjs/",
  },
  openGraph: {
    type: "website",
    url: `${siteConfig.url}/showcase/yolov5-tfjs/`,
    title: `${TITLE} | ${siteConfig.title}`,
    description: DESCRIPTION,
    siteName: siteConfig.title,
  },
};

export default function YoloV5Page() {
  return (
    <ShowcaseShell
      title={TITLE}
      intro={DESCRIPTION}
      sourceHref="https://github.com/Hyuto/Hyuto.github.io/tree/master/v4/src/features/showcase/yolov5-tfjs"
    >
      <YoloV5Loader />
    </ShowcaseShell>
  );
}
