export async function fileToDataUrl(file: File): Promise<string> {
  if (file.size > 12 * 1024 * 1024) {
    throw new Error("Each photo must be under 12 MB.");
  }
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    throw new Error("This photo couldn’t be read. Choose a JPEG, PNG, or WebP.");
  }
  try {
    const maxEdge = 1280;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This photo couldn’t be prepared.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.82);
    canvas.width = 0;
    canvas.height = 0;
    return url;
  } finally {
    bitmap.close();
  }
}

export function releaseStrings(values: Array<string | null> | null) {
  if (!values) return;
  for (let index = 0; index < values.length; index += 1) values[index] = "";
  values.length = 0;
}
