import * as tf from "@tensorflow/tfjs";

let tfInitPromise: Promise<void> | null = null;
let prodModeEnabled = false;

export async function ensureTfReady(): Promise<void> {
  if (!prodModeEnabled) {
    tf.enableProdMode();
    prodModeEnabled = true;
  }

  if (!tfInitPromise) {
    tfInitPromise = (async () => {
      try {
        const ok = await tf.setBackend("webgl");
        if (!ok) {
          await tf.setBackend("cpu");
        }
      } catch {
        await tf.setBackend("cpu");
      }
      await tf.ready();
    })();
  }

  await tfInitPromise;
}
