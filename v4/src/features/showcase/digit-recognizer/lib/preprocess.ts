import type * as tf from "@tensorflow/tfjs";

export const DIGIT_LABELS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const DIGIT_INPUT_SIZE = 28;
export const ZERO_DIGIT_PROBABILITIES = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] as const;

/**
 * Matches v3's 25px stroke on a 250px canvas (10% ratio) at any responsive width.
 */
export function computeStrokeWidth(canvasCssWidth: number): number {
  return Math.max(8, Math.round(canvasCssWidth * 0.1));
}

export function argmaxIndex(values: readonly number[]): number {
  if (values.length === 0) {
    return -1;
  }
  let bestIdx = 0;
  let bestVal = values[0] ?? -Infinity;
  for (let i = 1; i < values.length; i += 1) {
    const val = values[i] ?? -Infinity;
    if (val > bestVal) {
      bestVal = val;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function preprocessDigitImage(
  tfLib: typeof tf,
  source: tf.PixelData | ImageData | HTMLCanvasElement,
): tf.Tensor4D {
  return tfLib.tidy(() => {
    const grayscale = tfLib.browser.fromPixels(source, 1);
    const resized = tfLib.image.resizeBilinear(grayscale, [DIGIT_INPUT_SIZE, DIGIT_INPUT_SIZE]);
    return resized.div(255).expandDims<tf.Tensor4D>(0).toFloat();
  });
}

export function runDigitInference(
  tfLib: typeof tf,
  model: tf.LayersModel,
  source: HTMLCanvasElement | ImageData,
): { prediction: string; probabilities: number[] } {
  const probabilities = tfLib.tidy(() => {
    const input = preprocessDigitImage(tfLib, source);
    const output = model.predict(input) as tf.Tensor;
    return Array.from(output.dataSync());
  });

  const bestIndex = argmaxIndex(probabilities);
  const prediction = DIGIT_LABELS[bestIndex] ?? "";

  return { prediction, probabilities };
}
