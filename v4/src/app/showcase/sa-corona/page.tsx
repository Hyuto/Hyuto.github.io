import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { SentimentDetectorLoader } from "@/features/showcase/sa-corona/loader";
import { getShowcase } from "@/lib/content";
import { buildShowcaseMetadata } from "@/lib/showcase-metadata";

const showcase = getShowcase("sa-corona");

export const metadata: Metadata = buildShowcaseMetadata(showcase);

export default function SentimentDetectorPage() {
  return (
    <ShowcaseShell
      title={showcase.title}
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
