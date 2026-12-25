import { createServerSupabaseClient } from "@/lib/supabase/server";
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
  FaqItem,
  GalleryItem,
  GuestbookEntry,
  Member,
  Mentor,
  PplSchool,
  SiteSettings,
  TimelineEvent,
  WorkItem,
} from "@/types/database";

function normalizeCohortLabel(label: string): string {
  return label
    .replace(/PPG\s+Prajabatan\s+Informatika(?!\s+dan\s+PPLG)/gi, "PPG Calon Guru Informatika dan PPLG")
    .replace(/PPG\s+Prajabatan/gi, "PPG Calon Guru");
}

const SAFE_EMPTY_SETTINGS: SiteSettings = {
  id: 1,
  site_name: "SYNTAX '26",
  cohort_label: "PPG Calon Guru Informatika dan PPLG • Gel. 2 (2026/2027)",
  university: "Universitas Pendidikan Indonesia",
  tagline: "Coding the Future, Educating with Heart — dari Bumi Siliwangi.",
  hero_image_url: "/images/hero-class.svg",
  current_phase: "",
  countdown_label: "",
  countdown_target_date: null,
  submission_code: "",
  instagram_url: null,
  email: null,
  footer_note:
    "Portal Angkatan Mahasiswa — Inisiatif Mahasiswa PPG Calon Guru Informatika dan PPLG UPI",
  footer_copyright: "2026–2027",
  footer_credit: "oleh Calon Guru Informatika dan PPLG Bumi Siliwangi",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_SITE_SETTINGS;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    console.error("[data] Gagal memuat site_settings dari Supabase:", error?.message);
    return SAFE_EMPTY_SETTINGS;
  }
  const settings = data as SiteSettings;
  return {
    ...settings,
    cohort_label: normalizeCohortLabel(
      settings.cohort_label || SAFE_EMPTY_SETTINGS.cohort_label
    ),
  };
}

export async function getPplSchools(): Promise<PplSchool[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_PPL_SCHOOLS;

  const { data, error } = await supabase
    .from("ppl_schools")
    .select("*")
    .order("name", { ascending: true });

  if (error || !data) {
    console.error("[data] Gagal memuat ppl_schools:", error?.message);
    return [];
  }
  return data as PplSchool[];
}

export async function getApprovedMembers(): Promise<Member[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_MEMBERS;

  const { data, error } = await supabase
    .from("members")
    .select("*, ppl_school:ppl_schools(*)")
    .eq("status", "approved")
    .order("rombel", { ascending: true })
    .order("full_name", { ascending: true });

  if (error || !data) {
    console.error("[data] Gagal memuat members:", error?.message);
    return [];
  }
  return data as Member[];
}

export async function getMentors(): Promise<Mentor[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_MENTORS;

  const { data, error } = await supabase
    .from("mentors")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("full_name", { ascending: true });

  if (error || !data) {
    console.error("[data] Gagal memuat mentors:", error?.message);
    return [];
  }
  return data as Mentor[];
}

export async function getApprovedWorks(): Promise<WorkItem[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_WORKS;

  const { data, error } = await supabase
    .from("works")
    .select("*")
    .eq("status", "approved")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("[data] Gagal memuat works:", error?.message);
    return [];
  }
  return data as WorkItem[];
}

export async function getTimelineEvents(): Promise<TimelineEvent[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_TIMELINE;

  const { data, error } = await supabase
    .from("timeline_events")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    console.error("[data] Gagal memuat timeline_events:", error?.message);
    return [];
  }
  return data as TimelineEvent[];
}

export async function getAcademicSchedules(): Promise<AcademicSchedule[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_SCHEDULES;

  const { data, error } = await supabase
    .from("academic_schedules")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    console.error("[data] Gagal memuat academic_schedules:", error?.message);
    return [];
  }
  return data as AcademicSchedule[];
}

export async function getAcademicAnnouncements(): Promise<AcademicAnnouncement[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_ANNOUNCEMENTS;

  const { data, error } = await supabase
    .from("academic_announcements")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false });

  if (error || !data) {
    console.error("[data] Gagal memuat academic_announcements:", error?.message);
    return [];
  }
  return data as AcademicAnnouncement[];
}

export async function getPublicNotices(): Promise<AcademicAnnouncement[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return MOCK_ANNOUNCEMENTS.filter(
      (a) => a.category === "Pengumuman" && !a.is_internal
    );
  }

  const { data, error } = await supabase
    .from("academic_announcements")
    .select("*")
    .eq("category", "Pengumuman")
    .eq("is_internal", false)
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false });

  if (error || !data) {
    console.error("[data] Gagal memuat public notices:", error?.message);
    return [];
  }
  return data as AcademicAnnouncement[];
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_GALLERY;

  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("[data] Gagal memuat gallery_items:", error?.message);
    return [];
  }
  return data as GalleryItem[];
}

export async function getApprovedGuestbook(): Promise<GuestbookEntry[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_GUESTBOOK;

  const { data, error } = await supabase
    .from("guestbook")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("[data] Gagal memuat guestbook:", error?.message);
    return [];
  }
  return data as GuestbookEntry[];
}

export async function getFaqItems(): Promise<FaqItem[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return MOCK_FAQ_ITEMS;

  const { data, error } = await supabase
    .from("faq_items")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) {
    console.error("[data] Gagal memuat faq_items:", error?.message);
    return [];
  }
  return data as FaqItem[];
}
