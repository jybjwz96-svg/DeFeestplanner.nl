import { PHOTO_MAX_SIDE } from "./photoRules";

/** Foto verkleinen in de browser tot een JPEG. Daarmee verdwijnen ook locatiegegevens (EXIF). */
export async function shrinkPhoto(file: File, maxSide = PHOTO_MAX_SIDE): Promise<{ blob: Blob; w: number; h: number }> {
  let source: ImageBitmap | HTMLImageElement;
  try {
    source = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    source = await new Promise<HTMLImageElement>((ok, fail) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => fail(new Error("Deze foto kunnen we niet openen."));
      img.src = URL.createObjectURL(file);
    });
  }
  const sw = "naturalWidth" in source ? source.naturalWidth : source.width;
  const sh = "naturalHeight" in source ? source.naturalHeight : source.height;
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Je browser kan deze foto niet verwerken.");
  ctx.drawImage(source, 0, 0, w, h);
  if ("close" in source) source.close();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.82));
  if (!blob) throw new Error("Deze foto kunnen we niet verwerken.");
  return { blob, w, h };
}

