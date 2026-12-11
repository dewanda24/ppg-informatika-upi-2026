import React from "react";
import type { Metadata } from "next";
import { MentorsClient } from "@/components/MentorsClient";
import { getMentors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dosen & Guru Pamong",
  description: "Apresiasi untuk Dosen UPI dan Guru Pamong PPG Calon Guru Informatika dan PPLG Gel. 2.",
};

export const dynamic = "force-dynamic";

export default async function MentorsPage() {
  const mentors = await getMentors();
  return <MentorsClient mentors={mentors} />;
}
