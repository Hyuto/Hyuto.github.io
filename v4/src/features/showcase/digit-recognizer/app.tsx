"use client";

import * as tf from "@tensorflow/tfjs";
import { Eraser, RefreshCw, Sparkles } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ModelLoader } from "@/components/showcase/model-loader";
import { ProbabilityChart } from "@/components/showcase/probability-chart";
import { Button } from "@/components/ui/button";
import { ensureTfReady } from "../_shared/tfjs";
import {
  computeStrokeWidth,
  DIGIT_INPUT_SIZE,
  DIGIT_LABELS,
  runDigitInference,
  ZERO_DIGIT_PROBABILITIES,
} from "./lib/preprocess";

const MODEL_PATH = "/model/digit-recognizer/model.json";

export function DigitRecognizerApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modelRef = useRef<tf.LayersModel | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [loadState, setLoadState] = useState<{
    status: "loading" | "ready" | "error";
    progress: number;
    error: string | null;
  }>({ status: "loading", progress: 0, error: null });
  const [reloadCount, setReloadCount] = useState(0);
  const [probabilities, setProbabilities] = useState<number[]>([...ZERO_DIGIT_PROBABILITIES]);
  const [prediction, setPrediction] = useState<string>("");
  const [inferenceError, setInferenceError] = useState<string | null>(null);

  const fillCanvasBlack = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }, []);

  // Size canvas responsively with DPR awareness while preserving black drawing surface.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function syncSize() {
      const el = canvasRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cssSize = Math.max(200, Math.round(rect.width || 280));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelSize = Math.round(cssSize * dpr);
      if (el.width !== pixelSize || el.height !== pixelSize) {
        el.width = pixelSize;
        el.height = pixelSize;
        fillCanvasBlack();
      }
    }

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [fillCanvasBlack]);

  // Load and warm up LayersModel; dispose on unmount.
  useEffect(() => {
    let cancelled = false;
    let loadedModel: tf.LayersModel | null = null;

    async function loadModel() {
      setLoadState({ status: "loading", progress: 0, error: null });
      try {
        await ensureTfReady();
        const net = await tf.loadLayersModel(MODEL_PATH, {
          onProgress: (fractions) => {
            if (!cancelled) {
              setLoadState({ status: "loading", progress: fractions, error: null });
            }
          },
        });

        if (cancelled) {
          net.dispose();
          return;
        }

        // Warm up model inside tidy so no warmup tensors linger.
        tf.tidy(() => {
          const dummy = tf.ones([1, DIGIT_INPUT_SIZE, DIGIT_INPUT_SIZE, 1]);
          net.predict(dummy);
        });

        loadedModel = net;
        modelRef.current = net;
        setLoadState({ status: "ready", progress: 1, error: null });
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : "Failed to load the digit model.";
          setLoadState({ status: "error", progress: 0, error: message });
        }
      }
    }

    void loadModel();

    return () => {
      cancelled = true;
      if (loadedModel) {
        loadedModel.dispose();
        if (modelRef.current === loadedModel) {
          modelRef.current = null;
        }
      }
    };
  }, [reloadCount]);

  function getCanvasPoint(event: ReactPointerEvent<HTMLCanvasElement>): { x: number; y: number } {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function drawStroke(
    canvas: HTMLCanvasElement,
    from: { x: number; y: number },
    to: { x: number; y: number },
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / Math.max(1, rect.width);
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = computeStrokeWidth(rect.width || 280) * scale;

    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (loadState.status !== "ready") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = getCanvasPoint(event);
    isDrawingRef.current = true;
    lastPointRef.current = point;
    drawStroke(event.currentTarget, point, point);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const nextPoint = getCanvasPoint(event);
    drawStroke(event.currentTarget, lastPointRef.current, nextPoint);
    lastPointRef.current = nextPoint;
  }

  function handlePointerEnd() {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  }

  function handlePredict() {
    const canvas = canvasRef.current;
    const model = modelRef.current;
    if (!canvas || !model) return;

    setInferenceError(null);
    try {
      const result = runDigitInference(tf, model, canvas);
      setPrediction(result.prediction);
      setProbabilities(result.probabilities);
    } catch (err) {
      setInferenceError(err instanceof Error ? err.message : "Failed to run prediction.");
    }
  }

  function handleClear() {
    fillCanvasBlack();
    setPrediction("");
    setProbabilities([...ZERO_DIGIT_PROBABILITIES]);
    setInferenceError(null);
  }

  const isBusy = loadState.status !== "ready";

  return (
    <div className="border-border bg-background relative flex flex-col gap-6 rounded-lg border p-4 sm:p-6">
      <ModelLoader
        visible={loadState.status === "loading"}
        progress={loadState.progress}
        message="Loading model"
      />

      {loadState.status === "error" ? (
        <div
          role="alert"
          className="border-destructive/40 bg-muted flex flex-col items-center gap-3 rounded-md border p-4 text-center font-sans text-sm"
        >
          <p className="text-destructive">Could not load model: {loadState.error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReloadCount((n) => n + 1)}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Retry
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="flex flex-col items-center gap-2">
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            aria-label="Handwritten digit drawing canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="border-border aspect-square w-full max-w-[320px] cursor-crosshair touch-none rounded-lg border bg-[#000000] shadow-xs sm:w-[280px]"
          />
          <p className="text-muted-foreground text-center font-sans text-xs">
            Draw a single digit (0&ndash;9) in the box above.
          </p>
        </div>

        <ProbabilityChart
          labels={DIGIT_LABELS}
          values={probabilities}
          datasetLabel="Probability"
          heightClassName="h-[300px]"
        />
      </div>

      {inferenceError ? (
        <p role="alert" className="text-destructive text-center font-sans text-sm">
          {inferenceError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button type="button" onClick={handlePredict} disabled={isBusy}>
          <Sparkles className="size-4" aria-hidden="true" />
          Predict
        </Button>
        <Button type="button" variant="outline" onClick={handleClear} disabled={isBusy}>
          <Eraser className="size-4" aria-hidden="true" />
          Clear
        </Button>
      </div>

      <div
        aria-live="polite"
        className="text-heading text-center font-sans text-xl font-bold empty:sr-only"
      >
        {prediction !== "" ? `Prediction : ${prediction}` : null}
      </div>
    </div>
  );
}
