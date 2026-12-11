import React from "react";
import type { Metadata } from "next";
import { AcademicClient } from "@/components/AcademicClient";
import {
  getAcademicAnnouncements,
  getAcademicSchedules,
  getTimelineEvents,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Info Akademik",
  description:
    "Jadwal kuliah Kelas A & B, tahapan akademik, pengumuman, dan tautan penting PPG Calon Guru Informatika dan PPLG UPI.",
};

export const dynamic = "force-dynamic";

export default async function AcademicPage() {
  const [schedules, announcements, timeline] = await Promise.all([
    getAcademicSchedules(),
    getAcademicAnnouncements(),
    getTimelineEvents(),
  ]);

  return (
    <AcademicClient
      schedules={schedules}
      announcements={announcements}
      timeline={timeline}
    />
  );
}
