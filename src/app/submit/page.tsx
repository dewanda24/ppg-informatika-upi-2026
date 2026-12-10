import React from "react";
import type { Metadata } from "next";
import { SubmitClient } from "@/components/SubmitClient";
import { getApprovedMembers, getPplSchools } from "@/lib/data";

export const metadata: Metadata = {
  title: "Kirim Data Angkatan",
  description:
    "Form input mandiri profil anggota Kelas A & B, karya/perangkat ajar, serta kesan dan pesan.",
};

export const dynamic = "force-dynamic";

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [schools, members, params] = await Promise.all([
    getPplSchools(),
    getApprovedMembers(),
    searchParams,
  ]);

  const initialTab =
    params.tab === "work" || params.tab === "guestbook" ? params.tab : "member";

  return (
    <SubmitClient
      schools={schools}
      existingMembers={members}
      initialTab={initialTab}
    />
  );
}
