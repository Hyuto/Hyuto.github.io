import type * as tf from "@tensorflow/tfjs";

export const DEFAULT_THRESHOLD = 0.35;
export const MAX_CLASS_FILTERS = 10;

export const YOLO_MODELS = [
  { id: "yolov5n", label: "YOLOv5n - lighter model", url: "/model/yolov5n_web_model/model.json" },
  { id: "yolov5s", label: "YOLOv5s", url: "/model/yolov5s_web_model/model.json" },
] as const;

export type YoloModelId = (typeof YOLO_MODELS)[number]["id"];

export interface DetectionBox {
  label: string;
  score: number;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function isValidThreshold(value: number): boolean {
  return Number.isFinite(value) && value > 0 && value < 1;
}

function getModelInputDimensions(model: tf.GraphModel): [number, number] {
  const shape = model.inputs[0]?.shape;
  const height = typeof shape?.[1] === "number" && shape[1] > 0 ? shape[1] : 640;
  const width = typeof shape?.[2] === "number" && shape[2] > 0 ? shape[2] : 640;
  return [height, width];
}

export function preprocessYoloSource(
  tfLib: typeof tf,
  source: tf.PixelData | ImageData | HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  inputHeight: number,
  inputWidth: number,
): tf.Tensor4D {
  return tfLib.tidy(() => {
    const pixels = tfLib.browser.fromPixels(source);
    const resized = tfLib.image.resizeBilinear(pixels, [inputHeight, inputWidth]);
    return resized.div(255).expandDims<tf.Tensor4D>(0);
  });
}

export function filterAndScaleDetections(params: {
  boxes: ArrayLike<number>;
  scores: ArrayLike<number>;
  classes: ArrayLike<number>;
  canvasWidth: number;
  canvasHeight: number;
  threshold: number;
  selectedClasses: readonly string[];
  labels: readonly string[];
}): DetectionBox[] {
  const { boxes, scores, classes, canvasWidth, canvasHeight, threshold, selectedClasses, labels } =
    params;
  const filterSet = selectedClasses.length > 0 ? new Set(selectedClasses) : null;
  const detections: DetectionBox[] = [];

  for (let i = 0; i < scores.length; i += 1) {
    const score = scores[i] ?? 0;
    if (score <= threshold) continue;

    const classIdx = Math.round(classes[i] ?? -1);
    const label = labels[classIdx];
    if (!label) continue;
    if (filterSet && !filterSet.has(label)) continue;

    const x1 = (boxes[i * 4] ?? 0) * canvasWidth;
    const y1 = (boxes[i * 4 + 1] ?? 0) * canvasHeight;
    const x2 = (boxes[i * 4 + 2] ?? 0) * canvasWidth;
    const y2 = (boxes[i * 4 + 3] ?? 0) * canvasHeight;

    detections.push({
      label,
      score,
      text: `${label} - ${(score * 100).toFixed(1)}%`,
      x: x1,
      y: y1,
      width: Math.max(0, x2 - x1),
      height: Math.max(0, y2 - y1),
    });
  }

  return detections;
}

export async function runYoloInference(params: {
  tfLib: typeof tf;
  model: tf.GraphModel;
  source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement;
  canvasWidth: number;
  canvasHeight: number;
  threshold: number;
  selectedClasses: readonly string[];
  labels: readonly string[];
}): Promise<DetectionBox[]> {
  const { tfLib, model, source, canvasWidth, canvasHeight, threshold, selectedClasses, labels } =
    params;
  const [inputHeight, inputWidth] = getModelInputDimensions(model);
  const input = preprocessYoloSource(tfLib, source, inputHeight, inputWidth);

  let outputs: tf.Tensor | tf.Tensor[] | null = null;
  try {
    outputs = await model.executeAsync(input);
    const tensorList = Array.isArray(outputs) ? outputs : [outputs];
    const [boxesTensor, scoresTensor, classesTensor] = tensorList;
    if (!boxesTensor || !scoresTensor || !classesTensor) {
      return [];
    }

    const [boxes, scores, classes] = await Promise.all([
      boxesTensor.data(),
      scoresTensor.data(),
      classesTensor.data(),
    ]);

    return filterAndScaleDetections({
      boxes,
      scores,
      classes,
      canvasWidth,
      canvasHeight,
      threshold,
      selectedClasses,
      labels,
    });
  } finally {
    input.dispose();
    if (outputs) {
      tfLib.dispose(outputs);
    }
  }
}
