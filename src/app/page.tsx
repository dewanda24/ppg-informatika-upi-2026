import React from "react";
import { HomeClient } from "@/components/HomeClient";
import {
  getAcademicAnnouncements,
  getAcademicSchedules,
  getApprovedMembers,
  getApprovedWorks,
  getGalleryItems,
  getMentors,
  getPplSchools,
  getSiteSettings,
  getTimelineEvents,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    members,
    schools,
    works,
    timeline,
    announcements,
    schedules,
    mentors,
    gallery,
  ] = await Promise.all([
    getSiteSettings(),
    getApprovedMembers(),
    getPplSchools(),
    getApprovedWorks(),
    getTimelineEvents(),
    getAcademicAnnouncements(),
    getAcademicSchedules(),
    getMentors(),
    getGalleryItems(),
  ]);

  return (
    <HomeClient
      settings={settings}
      members={members}
      schools={schools}
      works={works}
      timeline={timeline}
      announcements={announcements}
      schedules={schedules}
      mentors={mentors}
      gallery={gallery}
    />
  );
}
