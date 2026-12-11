import React from "react";
import type { Metadata } from "next";
import { JourneyClient } from "@/components/JourneyClient";
import { getTimelineEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Perjalanan PPG",
  description: "Timeline perjalanan 2 semester PPG Calon Guru Informatika dan PPLG Gel. 2 (2026/2027) UPI.",
};

export const dynamic = "force-dynamic";

export default async function JourneyPage() {
  const events = await getTimelineEvents();
  return <JourneyClient events={events} />;
}
