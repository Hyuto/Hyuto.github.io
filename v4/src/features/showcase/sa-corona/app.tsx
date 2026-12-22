"use client";

import { RefreshCw, RotateCcw, Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ModelLoader } from "@/components/showcase/model-loader";
import { ProbabilityChart } from "@/components/showcase/probability-chart";
import { Button } from "@/components/ui/button";
import { createSentimentSession, type SentimentSessionHandle } from "./lib/ort-session";
import { SENTIMENT_LABELS, ZERO_SENTIMENT_PROBABILITIES } from "./lib/preprocess";

function describeLoadError(err: unknown): string {
  const message = err instanceof Error ? err.message : "";
  if (message === "" || message.includes("no available backend")) {
    return "the ONNX runtime did not start. Check your connection, then retry.";
  }
  return message;
}

export function SentimentDetectorApp() {
  const sessionRef = useRef<SentimentSessionHandle | null>(null);
  const [words, setWords] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [probabilities, setProbabilities] = useState<number[]>([...ZERO_SENTIMENT_PROBABILITIES]);

  useEffect(() => {
    let cancelled = false;
    let activeSession: SentimentSessionHandle | null = null;

    async function init() {
      setStatus("loading");
      setErrorMessage(null);
      try {
        const session = await createSentimentSession();
        if (cancelled) {
          await session.release();
          return;
        }
        activeSession = session;
        sessionRef.current = session;
        setStatus("ready");
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(describeLoadError(err));
          setStatus("error");
        }
      }
    }

    void init();

    return () => {
      cancelled = true;
      if (activeSession) {
        const toRelease = activeSession;
        if (sessionRef.current === toRelease) {
          sessionRef.current = null;
        }
        void toRelease.release();
      }
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const session = sessionRef.current;
    if (!session || words.trim().length === 0) return;

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await session.predict(words);
      setPrediction(result.label);
      setProbabilities(result.probabilities);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to run sentiment prediction.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setWords("");
    setPrediction(null);
    setProbabilities([...ZERO_SENTIMENT_PROBABILITIES]);
    setErrorMessage(null);
  }

  const isDisabled = status !== "ready" || submitting;

  return (
    <div className="border-border bg-background relative flex flex-col gap-6 rounded-lg border p-4 sm:p-6">
      <ModelLoader visible={status === "loading"} message="Loading ONNX model" />

      {status === "error" ? (
        <div
          role="alert"
          className="border-destructive/40 bg-muted flex flex-col items-center gap-3 rounded-md border p-4 text-center font-sans text-sm"
        >
          <p className="text-destructive">Could not load model: {errorMessage}</p>
          {/* ONNX Runtime remembers a failed start, so only a fresh page can try again. */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Retry
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <form
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          className="flex flex-col gap-3"
        >
          <label htmlFor="sa-words" className="text-heading font-sans text-sm font-semibold">
            Words
          </label>
          <textarea
            id="sa-words"
            rows={6}
            value={words}
            onChange={(event) => setWords(event.target.value)}
            disabled={isDisabled}
            placeholder="Ketik kalimat berbahasa Indonesia..."
            className="border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-ring min-h-[160px] w-full resize-y rounded-md border p-3 font-sans text-base focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 sm:text-sm"
          />

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button type="submit" disabled={isDisabled || words.trim().length === 0}>
              <Send className="size-4" aria-hidden="true" />
              Submit
            </Button>
            <Button type="button" variant="outline" onClick={handleReset} disabled={isDisabled}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset
            </Button>
          </div>
        </form>

        <ProbabilityChart
          labels={SENTIMENT_LABELS}
          values={probabilities}
          datasetLabel="Probability"
          heightClassName="h-[240px]"
        />
      </div>

      {status === "ready" && errorMessage ? (
        <p role="alert" className="text-destructive text-center font-sans text-sm">
          {errorMessage}
        </p>
      ) : null}

      <div
        aria-live="polite"
        className="text-heading text-center font-sans text-xl font-bold empty:sr-only"
      >
        {prediction ? `Prediction : ${prediction}` : null}
      </div>
    </div>
  );
}
