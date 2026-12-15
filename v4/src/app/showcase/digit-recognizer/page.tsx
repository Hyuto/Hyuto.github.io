import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { siteConfig } from "@/config/site";
import { DigitRecognizerLoader } from "@/features/showcase/digit-recognizer/loader";

const TITLE = "Digit Recognizer";
const DESCRIPTION = "MNIST Digit Recognizer using Tensorflow.js";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/showcase/digit-recognizer/",
  },
  openGraph: {
    type: "website",
    url: `${siteConfig.url}/showcase/digit-recognizer/`,
    title: `${TITLE} | ${siteConfig.title}`,
    description: DESCRIPTION,
    siteName: siteConfig.title,
  },
};

export default function DigitRecognizerPage() {
  return (
    <ShowcaseShell
      title={TITLE}
      intro="Using Tensorflow.js to predict handdrawing digits. Model trained on 42.000 MNIST data + Augmentation with 99.62% of accuracy."
      sourceHref="https://github.com/Hyuto/Hyuto.github.io/tree/master/v4/src/features/showcase/digit-recognizer"
    >
      <DigitRecognizerLoader />
    </ShowcaseShell>
  );
}
