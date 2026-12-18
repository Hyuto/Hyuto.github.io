import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const STABILITY_RUNS = 20;

/** Reads `tf.memory().numTensors` from the TensorFlow.js engine singleton tfjs-core puts on `window`. */
async function getTensorCount(page: Page): Promise<number> {
  return page.evaluate(() => {
    const engine = (window as unknown as { _tfengine?: { memory(): { numTensors: number } } })
      ._tfengine;
    if (!engine) {
      throw new Error("TensorFlow.js engine is not initialised on window._tfengine");
    }
    return engine.memory().numTensors;
  });
}

const SHOWCASE_ROUTES = [
  { url: "/showcase/digit-recognizer/", heading: "Digit Recognizer" },
  { url: "/showcase/sa-corona/", heading: "Sentiment Detector [ID]" },
  { url: "/showcase/yolov5-tfjs/", heading: "Object Detection using YOLOv5" },
] as const;

test.describe("Showcase shells & accessibility", () => {
  for (const route of SHOWCASE_ROUTES) {
    test(`${route.url} renders cleanly on mobile & desktop in light & dark`, async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));

      const res = await page.goto(route.url);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();

      for (const viewport of [
        { width: 375, height: 812 },
        { width: 1280, height: 720 },
      ]) {
        for (const colorScheme of ["light", "dark"] as const) {
          await page.setViewportSize(viewport);
          await page.emulateMedia({ colorScheme });

          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth,
          );
          expect(overflow).toBe(false);

          const axe = await new AxeBuilder({ page }).analyze();
          expect(
            axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical"),
          ).toEqual([]);
        }
      }

      expect(pageErrors).toEqual([]);
    });
  }
});

test.describe("Showcase live inference @slow", () => {
  test("Digit Recognizer loads model, predicts a drawn digit, and clears cleanly @slow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/showcase/digit-recognizer/");

    const predictBtn = page.getByRole("button", { name: "Predict" });
    await expect(predictBtn).toBeEnabled({ timeout: 30_000 });

    const canvas = page.locator('canvas[aria-label="Handwritten digit drawing canvas"]');
    const box = await canvas.boundingBox();
    if (!box) throw new Error("Drawing canvas not visible");

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.8, { steps: 10 });
    await page.mouse.up();

    await predictBtn.click();
    await expect(page.getByText(/^Prediction : [0-9]$/)).toBeVisible({ timeout: 15_000 });
    await expect(predictBtn).toBeEnabled();

    // Spec 7.1: tensor count must stay stable across repeated inferences (no leaked tensors).
    const baselineTensors = await getTensorCount(page);
    for (let run = 0; run < STABILITY_RUNS; run += 1) {
      await predictBtn.click();
      await expect(predictBtn).toBeEnabled();
    }
    await expect.poll(() => getTensorCount(page)).toBe(baselineTensors);

    await page.getByRole("button", { name: "Clear" }).click();
    await expect(page.getByText(/^Prediction :/)).toHaveCount(0);
    expect(consoleErrors).toEqual([]);
  });

  test("Sentiment Detector loads ONNX model, runs string-tensor inference, and resets @slow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/showcase/sa-corona/");

    const textarea = page.getByLabel("Words");
    await expect(textarea).toBeEnabled({ timeout: 45_000 });

    await textarea.fill("semoga semua warga sehat dan pandemi segera berakhir");
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page.getByText(/^Prediction : (Negatif|Netral|Positif)$/)).toBeVisible({
      timeout: 20_000,
    });

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(textarea).toHaveValue("");
    await expect(page.getByText(/^Prediction :/)).toHaveCount(0);
    expect(consoleErrors).toEqual([]);
  });

  test("YOLOv5 loads yolov5n, runs inference on a local image, and supports settings @slow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/showcase/yolov5-tfjs/");

    const openImageBtn = page.getByRole("button", { name: "Open Local Image" });
    await expect(openImageBtn).toBeEnabled({ timeout: 45_000 });

    const sampleImage = path.resolve(import.meta.dirname, "../../public/images/profile-pic.png");
    await page.locator('input[type="file"]').setInputFiles(sampleImage);

    const detectedText = page.getByText(/^Detected \d+ object/);
    await expect(detectedText).toBeVisible({ timeout: 30_000 });

    // The fixture photo contains a person, so at least one box must be detected and drawn.
    const detectedCount = Number(
      /Detected (\d+)/.exec((await detectedText.textContent()) ?? "")?.[1],
    );
    expect(detectedCount).toBeGreaterThanOrEqual(1);
    const boxPixels = await page
      .locator('canvas[aria-label="Object detection bounding boxes overlay"]')
      .evaluate((element) => {
        const canvas = element as HTMLCanvasElement;
        const ctx = canvas.getContext("2d");
        if (!ctx) return 0;
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i] === 0 && data[i + 1] === 255 && data[i + 2] === 0 && data[i + 3] === 255) {
            count += 1;
          }
        }
        return count;
      });
    expect(boxPixels).toBeGreaterThan(0);

    await page.getByRole("button", { name: "Settings" }).click();
    const thresholdInput = page.getByLabel("Confidence Threshold", { exact: true });
    await expect(thresholdInput).toBeVisible();

    // Each threshold change re-runs detection on the open image; tensors must not accumulate.
    const baselineTensors = await getTensorCount(page);
    for (let run = 0; run < STABILITY_RUNS; run += 1) {
      await thresholdInput.fill(run % 2 === 0 ? "0.3" : "0.4");
      await expect(
        page.getByText(new RegExp(`threshold ${run % 2 === 0 ? "0.30" : "0.40"}`)),
      ).toBeVisible();
    }
    await expect.poll(() => getTensorCount(page), { timeout: 30_000 }).toBe(baselineTensors);
    await expect(detectedText).toBeVisible();

    await page.getByRole("button", { name: "Close local image" }).click();
    await expect(page.getByText(/^Detected \d+ object/)).toHaveCount(0);
    expect(consoleErrors).toEqual([]);
  });
});
