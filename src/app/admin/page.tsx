import React from "react";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { AdminDashboard } from "@/components/AdminDashboard";
import {
  MOCK_ANNOUNCEMENTS,
  MOCK_FAQ_ITEMS,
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
  AdminActivityLog,
  AdminRole,
  AdminUserProfile,
  FaqItem,
  GalleryItem,
  GuestbookEntry,
  Member,
  Mentor,
  PplSchool,
  Rombel,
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
        userId="demo-superadmin"
        userEmail="mode-preview@local"
        adminRole="superadmin"
        adminRombel={null}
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
        initialFaqItems={MOCK_FAQ_ITEMS}
        initialActivityLogs={[]}
        initialAdmins={[]}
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
    .select("user_id, role, rombel, display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    redirect("/admin/login");
  }

  const adminRole: AdminRole =
    adminRow.role === "class_admin" ? "class_admin" : "superadmin";
  const adminRombel: Rombel | null =
    adminRow.rombel === "A" || adminRow.rombel === "B" ? adminRow.rombel : null;
  const isSuperadmin = adminRole === "superadmin";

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
    faqRes,
    activityLogsRes,
    adminsRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).single(),
    isSuperadmin
      ? supabase.from("app_secrets").select("*").eq("id", 1).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("members").select("*").order("created_at", { ascending: false }),
    supabase.from("works").select("*").order("created_at", { ascending: false }),
    supabase.from("guestbook").select("*").order("created_at", { ascending: false }),
    supabase.from("ppl_schools").select("*").order("name", { ascending: true }),
    supabase.from("timeline_events").select("*").order("sort_order", { ascending: true }),
    supabase.from("academic_schedules").select("*").order("sort_order", { ascending: true }),
    supabase.from("academic_announcements").select("*").order("published_at", { ascending: false }),
    supabase.from("mentors").select("*").order("sort_order", { ascending: true }),
    supabase.from("gallery_items").select("*").order("created_at", { ascending: false }),
    supabase
      .from("faq_items")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("sort_order", { ascending: true }),
    isSuperadmin
      ? supabase
          .from("admin_activity_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),
    isSuperadmin
      ? supabase.from("admin_users").select("user_id, role, rombel, display_name, created_at").order("created_at", { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  const secretRow = secretRes.data as {
    submission_code?: string;
    internal_drive_code?: string | null;
  } | null;
  const mergedSettings: SiteSettings = {
    ...((settingsRes.data as SiteSettings) || MOCK_SITE_SETTINGS),
    submission_code: isSuperadmin
      ? secretRow?.submission_code ??
        (settingsRes.data as SiteSettings | null)?.submission_code ??
        ""
      : "",
    internal_drive_code: isSuperadmin
      ? secretRow?.internal_drive_code ?? ""
      : "",
  };

  return (
    <AdminDashboard
      isDemoMode={false}
      userId={user.id}
      userEmail={user.email || "admin"}
      adminRole={adminRole}
      adminRombel={adminRombel}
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
      initialFaqItems={(faqRes.data as FaqItem[]) || []}
      initialActivityLogs={(activityLogsRes.data as AdminActivityLog[]) || []}
      initialAdmins={(adminsRes.data as AdminUserProfile[]) || []}
    />
  );
}
