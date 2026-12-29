export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Validates that an image is under 10 MB and compresses/resizes it
 * client-side using HTML5 Canvas (WebP/JPEG) to save storage & bandwidth.
 */
export async function validateAndCompressImage(
  file: File,
  options?: { maxDimension?: number; quality?: number }
): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecione um arquivo de imagem válido (JPG, PNG ou WEBP).");
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("A imagem deve ter no máximo 10 MB.");
  }

  // Keep GIFs untouched to preserve animation
  if (file.type === "image/gif") {
    return file;
  }

  const maxDimension = options?.maxDimension ?? 900;
  const quality = options?.quality ?? 0.82;

  try {
    const img = await loadImage(file);
    let { width, height } = img;

    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);

    // Prefer WebP for best size/quality ratio; fallback to JPEG
    const targetType =
      file.type === "image/png" ? "image/webp" : "image/webp";
    let blob = await canvasToBlob(canvas, targetType, quality);
    if (!blob || blob.size === 0) {
      blob = await canvasToBlob(canvas, "image/jpeg", quality);
    }
    if (!blob) return file;

    // Only use compressed file if it is actually smaller than original
    if (blob.size >= file.size) {
      return file;
    }

    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    return new File([blob], `${baseName}.${ext}`, {
      type: blob.type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), type, quality);
  });
}
