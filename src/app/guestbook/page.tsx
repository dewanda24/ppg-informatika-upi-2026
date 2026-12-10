import React from "react";
import type { Metadata } from "next";
import { GuestbookClient } from "@/components/GuestbookClient";
import { getApprovedGuestbook } from "@/lib/data";

export const metadata: Metadata = {
  title: "Kesan & Pesan",
  description: "Dinding ucapan dan harapan PPG Prajabatan Informatika Gel. 2 UPI.",
};

export const dynamic = "force-dynamic";

export default async function GuestbookPage() {
  const entries = await getApprovedGuestbook();
  return <GuestbookClient entries={entries} />;
}
