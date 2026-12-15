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

  const scaleFactor = Math.max(1, canvas.width / 640);
  const fontSize = Math.round(16 * scaleFactor);
  const lineWidth = Math.max(2, Math.round(2 * scaleFactor));
  const padY = Math.round(4 * scaleFactor);
  const padX = Math.round(6 * scaleFactor);

  ctx.font = `600 ${fontSize}px sans-serif`;
  ctx.textBaseline = "top";
  ctx.lineWidth = lineWidth;

  for (const det of detections) {
    ctx.strokeStyle = "#00FF00";
    ctx.strokeRect(det.x, det.y, det.width, det.height);

    const textWidth = ctx.measureText(det.text).width;
    const boxHeight = fontSize + padY;
    const labelY = det.y - boxHeight >= 0 ? det.y - boxHeight : det.y;

    ctx.fillStyle = "#00FF00";
    ctx.fillRect(det.x - lineWidth / 2, labelY, textWidth + padX * 2, boxHeight);

    ctx.fillStyle = "#ffffff";
    ctx.fillText(det.text, det.x - lineWidth / 2 + padX, labelY + padY / 2);
  }
}
