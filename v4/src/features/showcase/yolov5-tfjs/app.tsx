"use client";

import * as tf from "@tensorflow/tfjs";
import { Camera, CameraOff, ImagePlus, RefreshCw, SlidersHorizontal, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type SyntheticEvent,
} from "react";
import { ModelLoader } from "@/components/showcase/model-loader";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ensureTfReady } from "../_shared/tfjs";
import labels from "./labels.json";
import { DEFAULT_THRESHOLD, runYoloInference, YOLO_MODELS, type YoloModelId } from "./lib/detect";
import { clearOverlayCanvas, renderDetectionBoxes } from "./lib/render-boxes";
import { YoloSettingsPanel } from "./settings-panel";

type ActiveSource = "none" | "image" | "webcam";

function describeCameraError(err: unknown): string {
  const name = err instanceof Error ? err.name : "";
  if (name === "NotAllowedError") {
    return "Camera access is blocked. Allow it in your browser settings, then try again.";
  }
  if (name === "NotFoundError") {
    return "No camera was found on this device.";
  }
  return err instanceof Error ? err.message : "Could not open the camera.";
}

export function YoloV5App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const modelRef = useRef<tf.GraphModel | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const detectingRef = useRef(false);
  const imageDetectingRef = useRef(false);
  const imageDetectPendingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const [modelId, setModelId] = useState<YoloModelId>("yolov5n");
  const [threshold, setThreshold] = useState<number>(DEFAULT_THRESHOLD);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [activeSource, setActiveSource] = useState<ActiveSource>("none");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState(1);
  const [detectionCount, setDetectionCount] = useState<number | null>(null);
  const [desktopSettingsOpen, setDesktopSettingsOpen] = useState(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<{
    status: "loading" | "ready" | "error";
    progress: number;
    error: string | null;
  }>({ status: "loading", progress: 0, error: null });

  // Refs allow changing threshold or class filters live while webcam runs.
  const thresholdRef = useRef(threshold);
  const selectedClassesRef = useRef(selectedClasses);
  useEffect(() => {
    thresholdRef.current = threshold;
  }, [threshold]);
  useEffect(() => {
    selectedClassesRef.current = selectedClasses;
  }, [selectedClasses]);

  const stopWebcam = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    clearOverlayCanvas(canvasRef.current);
    setActiveSource((prev) => (prev === "webcam" ? "none" : prev));
    setDetectionCount(null);
  }, []);

  const closeLocalImage = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setImageUrl(null);
    clearOverlayCanvas(canvasRef.current);
    setActiveSource((prev) => (prev === "image" ? "none" : prev));
    setDetectionCount(null);
  }, []);

  const detectImageOnce = useCallback(async () => {
    const model = modelRef.current;
    const img = imageRef.current;
    const canvas = canvasRef.current;
    if (!model || !img || !canvas || img.naturalWidth === 0 || img.naturalHeight === 0) {
      return;
    }

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    try {
      const detections = await runYoloInference({
        tfLib: tf,
        model,
        source: img,
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        threshold: thresholdRef.current,
        selectedClasses: selectedClassesRef.current,
        labels,
      });
      renderDetectionBoxes(canvas, detections);
      setDetectionCount(detections.length);
      setRuntimeError(null);
    } catch (err) {
      setRuntimeError(err instanceof Error ? err.message : "Failed to run object detection.");
    }
  }, []);

  // Coalesce requests: while an inference runs, further requests (e.g. dragging the threshold
  // slider) collapse into one follow-up run that reads the latest settings from refs. This avoids
  // queuing many concurrent inferences and drawing a stale result last.
  const detectCurrentImage = useCallback(async () => {
    if (imageDetectingRef.current) {
      imageDetectPendingRef.current = true;
      return;
    }

    imageDetectingRef.current = true;
    try {
      do {
        imageDetectPendingRef.current = false;
        await detectImageOnce();
      } while (imageDetectPendingRef.current && mountedRef.current);
    } finally {
      imageDetectingRef.current = false;
    }
  }, [detectImageOnce]);

  // Re-run detection on an open static image when threshold or class filters change.
  useEffect(() => {
    if (activeSource === "image" && loadState.status === "ready") {
      void detectCurrentImage();
    }
  }, [activeSource, loadState.status, threshold, selectedClasses, detectCurrentImage]);

  // Load selected GraphModel and warm it up; dispose cleanly on model switch or unmount.
  useEffect(() => {
    let cancelled = false;
    let loadedModel: tf.GraphModel | null = null;
    const targetModel = YOLO_MODELS.find((m) => m.id === modelId) ?? YOLO_MODELS[0];

    async function load() {
      setLoadState({ status: "loading", progress: 0, error: null });
      setRuntimeError(null);
      try {
        await ensureTfReady();
        const graph = await tf.loadGraphModel(targetModel.url, {
          onProgress: (fractions) => {
            if (!cancelled) {
              setLoadState({ status: "loading", progress: fractions, error: null });
            }
          },
        });

        if (cancelled) {
          graph.dispose();
          return;
        }

        const shape = graph.inputs[0]?.shape?.map((dim) => (dim > 0 ? dim : 1)) ?? [1, 640, 640, 3];
        const dummyInput = tf.ones(shape);
        const warmupOut = await graph.executeAsync(dummyInput);
        tf.dispose(warmupOut);
        dummyInput.dispose();

        loadedModel = graph;
        modelRef.current = graph;
        setLoadState({ status: "ready", progress: 1, error: null });
      } catch (err) {
        if (!cancelled) {
          setLoadState({
            status: "error",
            progress: 0,
            error: err instanceof Error ? err.message : "Failed to load YOLOv5 model.",
          });
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
      stopWebcam();
      if (loadedModel) {
        loadedModel.dispose();
        if (modelRef.current === loadedModel) {
          modelRef.current = null;
        }
      }
    };
  }, [modelId, reloadCount, stopWebcam]);

  const scheduleWebcamFrame = useCallback(() => {
    async function tick() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const model = modelRef.current;

      if (!streamRef.current || !video || !canvas || !model) {
        return;
      }

      if (!detectingRef.current && video.readyState >= 2 && video.videoWidth > 0) {
        detectingRef.current = true;
        try {
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
          }
          const detections = await runYoloInference({
            tfLib: tf,
            model,
            source: video,
            canvasWidth: canvas.width,
            canvasHeight: canvas.height,
            threshold: thresholdRef.current,
            selectedClasses: selectedClassesRef.current,
            labels,
          });
          if (streamRef.current) {
            renderDetectionBoxes(canvas, detections);
            setDetectionCount(detections.length);
          }
        } catch (err) {
          setRuntimeError(err instanceof Error ? err.message : "Webcam inference error.");
        } finally {
          detectingRef.current = false;
        }
      }

      if (streamRef.current) {
        rafIdRef.current = requestAnimationFrame(() => {
          void tick();
        });
      }
    }

    rafIdRef.current = requestAnimationFrame(() => {
      void tick();
    });
  }, []);

  async function handleOpenWebcam() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setRuntimeError("Camera access is not supported in this browser.");
      return;
    }

    closeLocalImage();
    setRuntimeError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "environment" },
      });
      if (!mountedRef.current) {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        return;
      }
      streamRef.current = stream;
      setActiveSource("webcam");

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        video.onloadedmetadata = () => {
          void video.play();
          scheduleWebcamFrame();
        };
      }
    } catch (err) {
      if (mountedRef.current) {
        setRuntimeError(describeCameraError(err));
      }
    }
  }

  function handleImageSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    stopWebcam();
    setRuntimeError(null);
    const objectUrl = URL.createObjectURL(file);
    setImageUrl(objectUrl);
    setActiveSource("image");
  }

  function handleImageLoad(event: SyntheticEvent<HTMLImageElement>) {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (naturalWidth > 0 && naturalHeight > 0) {
      setAspectRatio(naturalWidth / naturalHeight);
    }
    if (imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }
    void detectCurrentImage();
  }

  function handleVideoResize(event: SyntheticEvent<HTMLVideoElement>) {
    const { videoWidth, videoHeight } = event.currentTarget;
    if (videoWidth > 0 && videoHeight > 0) {
      setAspectRatio(videoWidth / videoHeight);
    }
  }

  function handleModelChange(nextModel: YoloModelId) {
    stopWebcam();
    setModelId(nextModel);
  }

  const isBusy = loadState.status !== "ready";

  return (
    <div className="border-border bg-background relative flex flex-col gap-5 rounded-lg border p-4 sm:p-6">
      <ModelLoader
        visible={loadState.status === "loading"}
        progress={loadState.progress}
        message={`Loading ${modelId}`}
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

      <div className="border-border bg-muted relative mx-auto flex min-h-[220px] w-full items-center justify-center overflow-hidden rounded-md border">
        {activeSource === "none" ? (
          <p className="text-muted-foreground px-4 py-12 text-center font-sans text-sm">
            Open a local image or start your webcam to detect objects.
          </p>
        ) : null}

        {/* Tall media stops at 70% of the screen height, so the controls below stay in reach. */}
        <div
          className={activeSource === "none" ? "hidden" : "relative w-full"}
          style={{ maxWidth: `calc(70svh * ${aspectRatio})` }}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            onResize={handleVideoResize}
            className={activeSource === "webcam" ? "block h-auto w-full" : "hidden"}
          />
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- client-selected local image blob URL for inference
            <img
              ref={imageRef}
              src={imageUrl}
              alt="Selected input for object detection"
              onLoad={handleImageLoad}
              className={activeSource === "image" ? "block h-auto w-full" : "hidden"}
            />
          ) : null}
          <canvas
            ref={canvasRef}
            aria-label="Object detection bounding boxes overlay"
            className="pointer-events-none absolute inset-0 size-full"
          />
        </div>
        {activeSource === "image" ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Close local image"
            onClick={closeLocalImage}
            className="bg-popover/90 absolute top-2 right-2"
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      {detectionCount !== null ? (
        <p aria-live="polite" className="text-muted-foreground text-center font-sans text-sm">
          Detected <strong className="text-heading">{detectionCount}</strong>{" "}
          {detectionCount === 1 ? "object" : "objects"} (threshold {threshold.toFixed(2)})
        </p>
      ) : null}

      {runtimeError ? (
        <p role="alert" className="text-destructive text-center font-sans text-sm">
          {runtimeError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
          aria-label="Choose local image"
        />

        <Button
          type="button"
          variant="outline"
          disabled={isBusy || activeSource === "webcam"}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          Open Local Image
        </Button>

        <Button
          type="button"
          variant={activeSource === "webcam" ? "default" : "outline"}
          disabled={isBusy || activeSource === "image"}
          onClick={() => {
            if (activeSource === "webcam") {
              stopWebcam();
            } else {
              void handleOpenWebcam();
            }
          }}
        >
          {activeSource === "webcam" ? (
            <>
              <CameraOff className="size-4" aria-hidden="true" />
              Close Webcam
            </>
          ) : (
            <>
              <Camera className="size-4" aria-hidden="true" />
              Open Webcam
            </>
          )}
        </Button>

        {/* Desktop collapsible settings button */}
        <Button
          type="button"
          variant={desktopSettingsOpen ? "default" : "outline"}
          disabled={isBusy}
          aria-expanded={desktopSettingsOpen}
          onClick={() => setDesktopSettingsOpen((open) => !open)}
          className="hidden sm:inline-flex"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Settings
        </Button>

        {/* Mobile bottom-sheet settings trigger */}
        <div className="sm:hidden">
          <Sheet open={mobileSettingsOpen} onOpenChange={setMobileSettingsOpen}>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" disabled={isBusy}>
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Settings
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom">
              <SheetHeader>
                <SheetTitle>Detection Settings</SheetTitle>
              </SheetHeader>
              <div className="-mx-5 -mt-1 -mb-3 overflow-y-auto px-5 pt-1 pb-3">
                <YoloSettingsPanel
                  threshold={threshold}
                  onThresholdChange={setThreshold}
                  modelId={modelId}
                  onModelChange={handleModelChange}
                  selectedClasses={selectedClasses}
                  onSelectedClassesChange={setSelectedClasses}
                  disabled={isBusy}
                />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {desktopSettingsOpen ? (
        <div className="border-border bg-muted/40 hidden rounded-md border p-4 sm:block">
          <YoloSettingsPanel
            threshold={threshold}
            onThresholdChange={setThreshold}
            modelId={modelId}
            onModelChange={handleModelChange}
            selectedClasses={selectedClasses}
            onSelectedClassesChange={setSelectedClasses}
            disabled={isBusy}
          />
        </div>
      ) : null}
    </div>
  );
}
