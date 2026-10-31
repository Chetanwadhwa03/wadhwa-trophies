/**
 * CLOUDINARY MEDIA CONFIG — the single place to edit.
 *
 * 1. Upload every file from the "media-to-upload" folder to your Cloudinary account.
 *    (Tip: in the upload preset, turn ON "Use filename" and turn OFF
 *    "Unique filename", so each file keeps its exact name, e.g. award-05-studio.webp)
 * 2. Replace YOUR_CLOUD_NAME below with your Cloudinary cloud name.
 *    If you keep the files inside a Cloudinary folder, add it after /upload,
 *    e.g. '.../image/upload/wadhwa' (no trailing slash).
 * 3. Need a different link for one specific file? Add it to `overrides`.
 */
const CLOUDINARY_IMAGE_BASE = 'https://res.cloudinary.com/vly1bki1/image/upload';
const CLOUDINARY_VIDEO_BASE = 'https://res.cloudinary.com/vly1bki1/video/upload';

// Optional: full URL for individual files, keyed by file name.
// Example: 'crystal-film.mp4': 'https://res.cloudinary.com/xyz/video/upload/v123/crystal.mp4'
const overrides: Record<string, string> = {};

/** Returns the Cloudinary URL for a media file name such as "award-05-studio.webp". */
export function media(file: string): string {
  if (overrides[file]) return overrides[file];
  const base = /\.(mp4|webm|mov)$/i.test(file)
    ? CLOUDINARY_VIDEO_BASE
    : CLOUDINARY_IMAGE_BASE;
  return `${base}/${file}`;
}
