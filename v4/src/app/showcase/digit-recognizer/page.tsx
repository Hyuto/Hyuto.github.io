import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { DigitRecognizerLoader } from "@/features/showcase/digit-recognizer/loader";
import { getShowcase } from "@/lib/content";
import { buildShowcaseMetadata } from "@/lib/showcase-metadata";

const showcase = getShowcase("digit-recognizer");

export const metadata: Metadata = buildShowcaseMetadata(showcase);

export default function DigitRecognizerPage() {
  return (
    <ShowcaseShell
      title={showcase.title}
      intro="Using Tensorflow.js to predict handdrawing digits. Model trained on 42.000 MNIST data + Augmentation with 99.62% of accuracy."
      sourceHref="https://github.com/Hyuto/Hyuto.github.io/tree/master/v4/src/features/showcase/digit-recognizer"
    >
      <DigitRecognizerLoader />
    </ShowcaseShell>
  );
}
