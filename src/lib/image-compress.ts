/**
 * Kompresi & konversi gambar otomatis di sisi browser sebelum diunggah ke Supabase Storage.
 * - Otomatis mengonversi file .HEIC / .HEIF (kamera iPhone) menjadi JPEG/WebP agar tampil di semua browser (Chrome, Edge, Android, iOS).
 * - Mengecilkan foto kamera HP (5-15 MB) menjadi WebP ringan (~200-450 KB).
 */
export async function compressImage(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<File> {
  const { maxWidth = 1600, maxHeight = 1600, quality = 0.82 } = options;

  let workingFile = file;
  const lowerName = file.name.toLowerCase();
  const isHeic =
    lowerName.endsWith(".heic") ||
    lowerName.endsWith(".heif") ||
    file.type === "image/heic" ||
    file.type === "image/heif";

  // 1. Konversi otomatis foto iPhone (.HEIC/.HEIF) ke JPEG agar bisa dirender browser
  if (isHeic) {
    try {
      const heic2anyModule = await import("heic2any");
      const heic2any = heic2anyModule.default;
      const converted = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: 0.9,
      });
      const jpegBlob = Array.isArray(converted) ? converted[0] : converted;
      const baseName = file.name.replace(/\.[^.]+$/, "");
      workingFile = new File([jpegBlob], `${baseName}.jpg`, {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    } catch {
      throw new Error(
        "Format foto .HEIC (iPhone) gagal dikonversi otomatis. Silakan ubah ke .JPG/.PNG terlebih dahulu lalu upload ulang."
      );
    }
  }

  // Jangan kompres SVG atau GIF animasi
  if (
    !workingFile.type.startsWith("image/") ||
    workingFile.type === "image/svg+xml" ||
    workingFile.type === "image/gif"
  ) {
    return workingFile;
  }

  // Jika sudah sangat kecil (< 250 KB) dan bukan HEIC, langsung pakai
  if (!isHeic && workingFile.size <= 250 * 1024) {
    return workingFile;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(workingFile);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(workingFile);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      const outputType = "image/webp";
      canvas.toBlob(
        (blob) => {
          if (!blob || (!isHeic && blob.size >= workingFile.size)) {
            resolve(workingFile);
            return;
          }
          const baseName = workingFile.name.replace(/\.[^.]+$/, "");
          resolve(
            new File([blob], `${baseName}.webp`, {
              type: outputType,
              lastModified: Date.now(),
            })
          );
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(workingFile);
    };

    img.src = objectUrl;
  });
}
