import React from "react";
import type { Metadata } from "next";
import { MembersClient } from "@/components/MembersClient";
import { getApprovedMembers } from "@/lib/data";

export const metadata: Metadata = {
  title: "Direktori Anggota",
  description:
    "Profil lengkap mahasiswa PPG Calon Guru Informatika dan PPLG UPI Gel. 2 (2026/2027) Kelas A & Kelas B.",
};

export const dynamic = "force-dynamic";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [members, params] = await Promise.all([
    getApprovedMembers(),
    searchParams,
  ]);
  return <MembersClient members={members} initialQuery={params.q || ""} />;
}
