import { describe, expect, it } from "vitest";
import { parseSentimentOutput, preprocessIndonesianText } from "./preprocess";

describe("sa-corona preprocess helpers", () => {
  it("tokenizes and stems Indonesian sentences with sastrawijs", () => {
    const processed = preprocessIndonesianText("Semoga semuanya sehat selalu!");
    expect(processed.length).toBeGreaterThan(0);
    expect(processed).toContain("sehat");
    expect(preprocessIndonesianText("   ")).toBe("");
  });

  it("maps numeric and BigInt ONNX label outputs to sentiment classes", () => {
    expect(
      parseSentimentOutput(new BigInt64Array([2n]), new Float32Array([0.1, 0.2, 0.7])),
    ).toEqual({
      label: "Positif",
      probabilities: [expect.closeTo(0.1, 5), expect.closeTo(0.2, 5), expect.closeTo(0.7, 5)],
    });

    expect(parseSentimentOutput([0], [0.8, 0.15, 0.05])).toEqual({
      label: "Negatif",
      probabilities: [0.8, 0.15, 0.05],
    });
  });
});
