import * as tf from "@tensorflow/tfjs";
import { beforeAll, describe, expect, it } from "vitest";
import labels from "../labels.json";
import { filterAndScaleDetections, isValidThreshold, preprocessYoloSource } from "./detect";

beforeAll(async () => {
  await tf.setBackend("cpu");
  await tf.ready();
});

describe("yolov5-tfjs detection helpers", () => {
  it("validates threshold strictly between 0 and 1", () => {
    expect(isValidThreshold(0.35)).toBe(true);
    expect(isValidThreshold(0.01)).toBe(true);
    expect(isValidThreshold(0.99)).toBe(true);
    expect(isValidThreshold(0)).toBe(false);
    expect(isValidThreshold(1)).toBe(false);
    expect(isValidThreshold(-0.2)).toBe(false);
    expect(isValidThreshold(Number.NaN)).toBe(false);
  });

  it("filters by threshold and selected classes and scales normalized boxes to intrinsic size", () => {
    const boxes = new Float32Array([
      0.1,
      0.2,
      0.5,
      0.8, // person (index 0)
      0.2,
      0.1,
      0.4,
      0.5, // car (index 2)
      0.0,
      0.0,
      0.1,
      0.1, // dog (index 16), below threshold
    ]);
    const scores = new Float32Array([0.875, 0.62, 0.2]);
    const classes = new Int32Array([0, 2, 16]);

    const allPassing = filterAndScaleDetections({
      boxes,
      scores,
      classes,
      canvasWidth: 800,
      canvasHeight: 600,
      threshold: 0.35,
      selectedClasses: [],
      labels,
    });

    expect(allPassing).toHaveLength(2);
    expect(allPassing[0]).toMatchObject({
      label: "person",
      text: "person - 87.5%",
    });
    expect(allPassing[0]?.x).toBeCloseTo(80, 2);
    expect(allPassing[0]?.y).toBeCloseTo(120, 2);
    expect(allPassing[0]?.width).toBeCloseTo(320, 2);
    expect(allPassing[0]?.height).toBeCloseTo(360, 2);

    const carOnly = filterAndScaleDetections({
      boxes,
      scores,
      classes,
      canvasWidth: 800,
      canvasHeight: 600,
      threshold: 0.35,
      selectedClasses: ["car"],
      labels,
    });

    expect(carOnly).toHaveLength(1);
    expect(carOnly[0]?.label).toBe("car");
  });

  it("preprocesses an image source into [1, 640, 640, 3] without leaking tensors", () => {
    const width = 40;
    const height = 30;
    const pixels = new Uint8Array(width * height * 4).fill(128);
    const fakePixelData: tf.PixelData = { data: pixels, width, height };

    const before = tf.memory().numTensors;
    const tensor = preprocessYoloSource(tf, fakePixelData, 640, 640);

    expect(tensor.shape).toEqual([1, 640, 640, 3]);
    expect(tensor.dtype).toBe("float32");

    tensor.dispose();
    expect(tf.memory().numTensors).toBe(before);
  });
});
