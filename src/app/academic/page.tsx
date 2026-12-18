import React from "react";
import type { Metadata } from "next";
import { AcademicClient } from "@/components/AcademicClient";
import {
  getAcademicAnnouncements,
  getAcademicSchedules,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Info Akademik",
  description:
    "Jadwal kuliah Kelas A & B, kalender Semester 1, pengumuman, dan tautan penting PPG Calon Guru Informatika dan PPLG UPI.",
};

export const dynamic = "force-dynamic";

export default async function AcademicPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ tab }, schedules, announcements] = await Promise.all([
    searchParams,
    getAcademicSchedules(),
    getAcademicAnnouncements(),
  ]);

  return (
    <AcademicClient
      schedules={schedules}
      announcements={announcements}
      initialTab={tab}
    />
  );
}
