import React from "react";
import type { Metadata } from "next";
import { PplMapClient } from "@/components/PplMapClient";
import { getApprovedMembers, getPplSchools } from "@/lib/data";

export const metadata: Metadata = {
  title: "Peta Sebaran PPL",
  description:
    "Peta interaktif persebaran sekolah mitra PPL mahasiswa PPG Calon Guru Informatika dan PPLG UPI Gel. 2.",
};

export const dynamic = "force-dynamic";

export default async function PplMapPage() {
  const [schools, members] = await Promise.all([
    getPplSchools(),
    getApprovedMembers(),
  ]);

  return <PplMapClient schools={schools} members={members} />;
}
