// Find a product from a photo. Two ways, tried in this order:
//   1. A barcode in the photo is read on the phone itself (browsers that can,
//      mainly Chrome on Android). Nothing is uploaded for that.
//   2. Otherwise the photo is made small and sent to the ShelfScout service,
//      where an AI model names the product (see backend/worker.js). The
//      service does not keep the photo.

import { SERVICE_API } from "./service.js";

// Photo search needs the service, so it is offered where the service answers.
export const canUsePhotos = Boolean(SERVICE_API);

// The number of a barcode in the photo, or "" when there is none or the
// browser cannot read barcodes.
export async function readBarcode(file) {
  if (!("BarcodeDetector" in window)) return "";
  try {
    const picture = await createImageBitmap(file);
    const codes = await new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] }).detect(picture);
    return codes[0]?.rawValue || "";
  } catch {
    return ""; // not a readable picture: let the AI try
  }
}

// The photo as a small JPEG (longest side 768 points), as base64 text.
async function shrink(file) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 768 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
}

// What the AI sees in the photo: { de, en, brand }, each possibly empty.
// A failed request throws an error that carries the status, e.g. 429 when
// the day's share of photos is used up.
export async function recognise(file) {
  const response = await fetch(`${SERVICE_API}/identify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: await shrink(file) }),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw Object.assign(new Error("Photo search failed"), { status: response.status });
  return response.json();
}
