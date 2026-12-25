import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SYNTAX '26 — PPG Calon Guru Informatika dan PPLG UPI",
    short_name: "SYNTAX '26",
    description:
      "Hub akademik, jadwal kuliah, peta sebaran PPL, galeri, dan portofolio angkatan PPG Calon Guru Informatika dan PPLG Gel. 2 UPI.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#c81e3a",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Jadwal & Info Akademik",
        short_name: "Akademik",
        url: "/academic",
      },
      {
        name: "Peta Sebaran PPL",
        short_name: "Peta PPL",
        url: "/ppl-map",
      },
      {
        name: "Direktori Anggota",
        short_name: "Anggota",
        url: "/members",
      },
    ],
  };
}
