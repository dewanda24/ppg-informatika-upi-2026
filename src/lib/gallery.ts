import type { GalleryItem } from "@/types/database";

/**
 * Mengembalikan daftar URL foto unik untuk 1 item galeri/liputan.
 * Mendukung kolom baru `image_urls` sekaligus fallback ke `image_url` lama.
 */
export function getGalleryImages(item: GalleryItem): string[] {
  const combined = [
    ...(Array.isArray(item.image_urls) ? item.image_urls : []),
    item.image_url,
  ]
    .map((u) => (typeof u === "string" ? u.trim() : ""))
    .filter(Boolean);

  return Array.from(new Set(combined));
}
