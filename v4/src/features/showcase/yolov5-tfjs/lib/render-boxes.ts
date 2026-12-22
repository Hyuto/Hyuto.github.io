import type { DetectionBox } from "./detect";

export function clearOverlayCanvas(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

export function renderDetectionBoxes(
  canvas: HTMLCanvasElement,
  detections: readonly DetectionBox[],
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // The canvas has the pixel size of its source but is shown at the size of the page column. Sizing
  // by the shown width keeps labels at 13 CSS pixels for every source and screen.
  const scaleFactor = canvas.width / (canvas.clientWidth || canvas.width);
  const fontSize = Math.max(1, Math.round(13 * scaleFactor));
  const lineWidth = Math.max(1, Math.round(2 * scaleFactor));
  const padY = Math.round(4 * scaleFactor);
  const padX = Math.round(6 * scaleFactor);

  ctx.font = `600 ${fontSize}px sans-serif`;
  ctx.textBaseline = "top";
  ctx.lineWidth = lineWidth;

  for (const det of detections) {
    ctx.strokeStyle = "#00FF00";
    ctx.strokeRect(det.x, det.y, det.width, det.height);

    const labelWidth = ctx.measureText(det.text).width + padX * 2;
    const labelX = Math.max(0, Math.min(det.x - lineWidth / 2, canvas.width - labelWidth));
    const boxHeight = fontSize + padY;
    const labelY = det.y - boxHeight >= 0 ? det.y - boxHeight : det.y;

    ctx.fillStyle = "#00FF00";
    ctx.fillRect(labelX, labelY, labelWidth, boxHeight);

    ctx.fillStyle = "#000000";
    ctx.fillText(det.text, labelX + padX, labelY + padY / 2);
  }
}
