import * as tf from "@tensorflow/tfjs";
import { beforeAll, describe, expect, it } from "vitest";
import {
  argmaxIndex,
  computeStrokeWidth,
  DIGIT_INPUT_SIZE,
  preprocessDigitImage,
} from "./preprocess";

beforeAll(async () => {
  await tf.setBackend("cpu");
  await tf.ready();
});

describe("digit-recognizer preprocess helpers", () => {
  it("keeps the 10% stroke-to-canvas ratio from v3", () => {
    expect(computeStrokeWidth(250)).toBe(25);
    expect(computeStrokeWidth(320)).toBe(32);
    expect(computeStrokeWidth(40)).toBe(8);
  });

  it("finds the highest probability index", () => {
    expect(argmaxIndex([0.05, 0.1, 0.72, 0.03, 0.1])).toBe(2);
    expect(argmaxIndex([])).toBe(-1);
  });

  it("produces a normalized [1, 28, 28, 1] float32 tensor without leaking memory", () => {
    const width = 56;
    const height = 56;
    const pixels = new Uint8Array(width * height * 4).fill(255);

    const fakePixelData: tf.PixelData = { data: pixels, width, height };
    const before = tf.memory().numTensors;
    const tensor = preprocessDigitImage(tf, fakePixelData);

    expect(tensor.shape).toEqual([1, DIGIT_INPUT_SIZE, DIGIT_INPUT_SIZE, 1]);
    expect(tensor.dtype).toBe("float32");
    expect(tensor.dataSync()[0]).toBeCloseTo(1, 5);

    tensor.dispose();
    expect(tf.memory().numTensors).toBe(before);
  });
});
