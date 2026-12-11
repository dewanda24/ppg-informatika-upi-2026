import React from "react";
import type { Metadata } from "next";
import { WorksClient } from "@/components/WorksClient";
import { getApprovedWorks } from "@/lib/data";

export const metadata: Metadata = {
  title: "Etalase Karya & Proyek Kepemimpinan",
  description:
    "Kumpulan Modul Ajar, Media Pembelajaran, Proyek Kepemimpinan, dan Aplikasi karya mahasiswa PPG Calon Guru Informatika dan PPLG UPI.",
};

export const dynamic = "force-dynamic";

export default async function WorksPage() {
  const works = await getApprovedWorks();
  return <WorksClient works={works} />;
}
