import React from "react";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { AdminDashboard } from "@/components/AdminDashboard";
import {
  MOCK_ANNOUNCEMENTS,
  MOCK_GALLERY,
  MOCK_GUESTBOOK,
  MOCK_MEMBERS,
  MOCK_MENTORS,
  MOCK_PPL_SCHOOLS,
  MOCK_SCHEDULES,
  MOCK_SITE_SETTINGS,
  MOCK_TIMELINE,
  MOCK_WORKS,
} from "@/lib/mock-data";
import type {
  AcademicAnnouncement,
  AcademicSchedule,
  GalleryItem,
  GuestbookEntry,
  Member,
  Mentor,
  PplSchool,
  SiteSettings,
  TimelineEvent,
  WorkItem,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <AdminDashboard
        isDemoMode
        userEmail="mode-preview@local"
        initialSettings={MOCK_SITE_SETTINGS}
        initialMembers={MOCK_MEMBERS}
        initialWorks={MOCK_WORKS}
        initialGuestbook={MOCK_GUESTBOOK}
        initialSchools={MOCK_PPL_SCHOOLS}
        initialTimeline={MOCK_TIMELINE}
        initialSchedules={MOCK_SCHEDULES}
        initialAnnouncements={MOCK_ANNOUNCEMENTS}
        initialMentors={MOCK_MENTORS}
        initialGallery={MOCK_GALLERY}
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/admin/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    redirect("/admin/login");
  }

  const [
    settingsRes,
    secretRes,
    membersRes,
    worksRes,
    guestbookRes,
    schoolsRes,
    timelineRes,
    schedulesRes,
    announcementsRes,
    mentorsRes,
    galleryRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).single(),
    supabase.from("app_secrets").select("submission_code").eq("id", 1).maybeSingle(),
    supabase.from("members").select("*").order("created_at", { ascending: false }),
    supabase.from("works").select("*").order("created_at", { ascending: false }),
    supabase.from("guestbook").select("*").order("created_at", { ascending: false }),
    supabase.from("ppl_schools").select("*").order("name", { ascending: true }),
    supabase.from("timeline_events").select("*").order("sort_order", { ascending: true }),
    supabase.from("academic_schedules").select("*").order("sort_order", { ascending: true }),
    supabase.from("academic_announcements").select("*").order("published_at", { ascending: false }),
    supabase.from("mentors").select("*").order("sort_order", { ascending: true }),
    supabase.from("gallery_items").select("*").order("created_at", { ascending: false }),
  ]);

  const mergedSettings: SiteSettings = {
    ...((settingsRes.data as SiteSettings) || MOCK_SITE_SETTINGS),
    submission_code: secretRes.data?.submission_code || "PPG-UPI-G2",
  };

  return (
    <AdminDashboard
      isDemoMode={false}
      userEmail={user.email || "admin"}
      initialSettings={mergedSettings}
      initialMembers={(membersRes.data as Member[]) || []}
      initialWorks={(worksRes.data as WorkItem[]) || []}
      initialGuestbook={(guestbookRes.data as GuestbookEntry[]) || []}
      initialSchools={(schoolsRes.data as PplSchool[]) || []}
      initialTimeline={(timelineRes.data as TimelineEvent[]) || []}
      initialSchedules={(schedulesRes.data as AcademicSchedule[]) || []}
      initialAnnouncements={(announcementsRes.data as AcademicAnnouncement[]) || []}
      initialMentors={(mentorsRes.data as Mentor[]) || []}
      initialGallery={(galleryRes.data as GalleryItem[]) || []}
    />
  );
}
