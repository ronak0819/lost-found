"use client";

/** Downscale a photo to keep uploads small, and compute features used for visual matching. */
export async function prepareImage(file: File): Promise<{ dataUrl: string; features: { hist: number[]; ahash: string } }> {
  const bitmap = await createImageBitmap(file);
  const max = 900;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale), h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.78);

  // 4x4x4 colour histogram over the centre 80% (where the object usually is).
  const sx = Math.round(w * 0.1), sy = Math.round(h * 0.1), sw = Math.round(w * 0.8), sh = Math.round(h * 0.8);
  const px = ctx.getImageData(sx, sy, sw, sh).data;
  const hist = new Array(64).fill(0);
  let n = 0;
  for (let i = 0; i < px.length; i += 16) {
    const r = px[i] >> 6, g = px[i + 1] >> 6, b = px[i + 2] >> 6;
    hist[r * 16 + g * 4 + b]++; n++;
  }
  const norm = hist.map((v) => v / Math.max(1, n));

  // 8x8 average hash
  const small = document.createElement("canvas");
  small.width = 8; small.height = 8;
  const sctx = small.getContext("2d")!;
  sctx.drawImage(bitmap, 0, 0, 8, 8);
  const sp = sctx.getImageData(0, 0, 8, 8).data;
  const grey: number[] = [];
  for (let i = 0; i < sp.length; i += 4) grey.push(0.299 * sp[i] + 0.587 * sp[i + 1] + 0.114 * sp[i + 2]);
  const avg = grey.reduce((a, b) => a + b, 0) / grey.length;
  let bits = "";
  grey.forEach((g) => (bits += g >= avg ? "1" : "0"));
  let ahash = "";
  for (let i = 0; i < 64; i += 4) ahash += parseInt(bits.slice(i, i + 4), 2).toString(16);
  return { dataUrl, features: { hist: norm.map((v) => Math.round(v * 10000) / 10000), ahash } };
}
