const MAX_WIDTH = 480;
const MAX_HEIGHT = 160;
/** The backend's limit (labs/domain/profile/signature-image.ts). */
const MAX_LENGTH = 80_000;

/** Shrinks a photo or scan of a signature to print size and returns it as image data. */
export async function toSignatureImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('This file could not be read as an image. Use a PNG or JPEG.');
  });
  const scale = Math.min(1, MAX_WIDTH / bitmap.width, MAX_HEIGHT / bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser could not prepare the image.');

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const png = canvas.toDataURL('image/png');
  if (png.length <= MAX_LENGTH) return png;

  // A photo is too large as PNG. JPEG has no transparency, so put it on white.
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}
