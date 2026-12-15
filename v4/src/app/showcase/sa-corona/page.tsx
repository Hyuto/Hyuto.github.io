import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { siteConfig } from "@/config/site";
import { SentimentDetectorLoader } from "@/features/showcase/sa-corona/loader";

const TITLE = "Sentiment Detector [ID]";
const DESCRIPTION = "Sentiment detector built with focused corona topic dataset using SVM";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/showcase/sa-corona/",
  },
  openGraph: {
    type: "website",
    url: `${siteConfig.url}/showcase/sa-corona/`,
    title: `${TITLE} | ${siteConfig.title}`,
    description: DESCRIPTION,
    siteName: siteConfig.title,
  },
};

export default function SentimentDetectorPage() {
  return (
    <ShowcaseShell
      title={TITLE}
      intro={
        <>
          Sentiment detector using TF-IDF and SVM trained with Indonesian twitter dataset on corona
          focused topic live in browser powered by{" "}
          <code className="bg-muted rounded-xs px-1 py-0.5 font-mono text-[0.9em]">
            onnxruntime-web
          </code>{" "}
          with <code className="bg-muted rounded-xs px-1 py-0.5 font-mono text-[0.9em]">wasm</code>{" "}
          backend.
        </>
      }
      sourceHref="https://github.com/Hyuto/Analisis-Sentimen-Corona-DKI-Jakarta"
      sourceLabel="Repository"
    >
      <SentimentDetectorLoader />
    </ShowcaseShell>
  );
}
