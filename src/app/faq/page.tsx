import React from "react";
import type { Metadata } from "next";
import { FaqClient } from "@/components/FaqClient";
import { getFaqItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pusat Bantuan & FAQ",
  description:
    "Panduan dan jawaban atas pertanyaan umum seputar PPG Calon Guru Informatika dan PPLG UPI, perkuliahan, administrasi, LMS, serta PPL 1 & 2.",
};

export const dynamic = "force-dynamic";

export default async function FaqPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; id?: string }>;
}) {
  const [{ q, id }, items] = await Promise.all([
    searchParams,
    getFaqItems(),
  ]);

  return (
    <FaqClient
      items={items}
      initialQuery={q || ""}
      initialOpenId={id}
    />
  );
}
