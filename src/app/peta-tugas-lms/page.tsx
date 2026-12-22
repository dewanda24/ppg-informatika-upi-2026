import React from "react";
import type { Metadata } from "next";
import { PetaTugasLmsClient } from "@/components/PetaTugasLmsClient";

export const metadata: Metadata = {
  title: "Peta Tugas LMS — Ruang GTK Study Copilot",
  description:
    "Ekstensi Chrome/Edge gratis untuk mahasiswa PPG: lacak tugas LMS Ruang GTK (Canvas), petakan keterkaitan materi ↔ tugas, download massal PDF/LK, dan panduan pengerjaan.",
};

export default function PetaTugasLmsPage() {
  return <PetaTugasLmsClient />;
}
