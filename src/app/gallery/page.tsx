import React from "react";
import type { Metadata } from "next";
import { GalleryClient } from "@/components/GalleryClient";
import { getGalleryItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "Galeri Momen",
  description: "Album foto kegiatan PPG Calon Guru Informatika dan PPLG Gel. 2 (2026/2027) UPI.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await getGalleryItems();
  return <GalleryClient items={items} />;
}
