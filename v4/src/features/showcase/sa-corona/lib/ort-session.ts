import type * as ort from "onnxruntime-web";
import { parseSentimentOutput, preprocessIndonesianText } from "./preprocess";

// Must match the exact pinned onnxruntime-web version in v4/package.json.
const ORT_VERSION = "1.31.1";
const ORT_WASM_CDN = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
const MODEL_PATH = "/model/sa-model/model.onnx";
const WARMUP_TEXT = "semoga semua sehat";

export interface SentimentSessionHandle {
  predict: (text: string) => Promise<{ label: string; probabilities: number[] }>;
  release: () => Promise<void>;
}

export async function createSentimentSession(): Promise<SentimentSessionHandle> {
  const ortLib: typeof ort = await import("onnxruntime-web");
  ortLib.env.wasm.wasmPaths = ORT_WASM_CDN;
  ortLib.env.wasm.numThreads = 1;

  const session = await ortLib.InferenceSession.create(MODEL_PATH, {
    executionProviders: ["wasm"],
  });

  // Warm up the ONNX wasm session with a neutral Indonesian sentence.
  const warmupTensor = new ortLib.Tensor("string", [preprocessIndonesianText(WARMUP_TEXT)], [1, 1]);
  await session.run({ words: warmupTensor });

  return {
    async predict(text: string) {
      const processed = preprocessIndonesianText(text);
      const inputTensor = new ortLib.Tensor("string", [processed], [1, 1]);
      const results = await session.run({ words: inputTensor });
      const labelTensor = results.label;
      const probTensor = results.probabilities;

      if (!labelTensor || !probTensor) {
        throw new Error("Unexpected ONNX model output tensors.");
      }

      return parseSentimentOutput(
        labelTensor.data,
        probTensor.data as unknown as ArrayLike<number>,
      );
    },
    async release() {
      await session.release();
    },
  };
}
