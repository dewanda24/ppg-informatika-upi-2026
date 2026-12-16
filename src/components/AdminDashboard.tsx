"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  LogOut,
  Check,
  X,
  Trash2,
  Plus,
  Pencil,
  Settings,
  Users,
  BookOpen,
  Calendar,
  MapPin,
  Clock,
  GraduationCap,
  Image as ImageIcon,
  MessageSquare,
  Upload,
  ExternalLink,
  AlertTriangle,
  Star,
  Layers,
  Activity,
  Search,
  Download,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image-compress";
import { getGalleryImages } from "@/lib/gallery";
import type {
  AcademicAnnouncement,
  AcademicSchedule,
  AdminActivityLog,
  AdminRole,
  AdminUserProfile,
  DayOfWeek,
  GalleryCategory,
  GalleryItem,
  GalleryRombel,
  GuestbookEntry,
  Member,
  Mentor,
  MentorRole,
  ModerationStatus,
  PplSchool,
  Rombel,
  SchoolLevel,
  SiteSettings,
  TimelineEvent,
  TimelineStatus,
  WorkItem,
} from "@/types/database";

type AdminTab =
  | "moderation"
  | "settings"
  | "academic"
  | "schools"
  | "timeline"
  | "mentors"
  | "gallery"
  | "members"
  | "activity";

interface AdminDashboardProps {
  isDemoMode: boolean;
  userId: string;
  userEmail: string;
  adminRole: AdminRole;
  adminRombel: Rombel | null;
  initialSettings: SiteSettings;
  initialMembers: Member[];
  initialWorks: WorkItem[];
  initialGuestbook: GuestbookEntry[];
  initialSchools: PplSchool[];
  initialTimeline: TimelineEvent[];
  initialSchedules: AcademicSchedule[];
  initialAnnouncements: AcademicAnnouncement[];
  initialMentors: Mentor[];
  initialGallery: GalleryItem[];
  initialActivityLogs: AdminActivityLog[];
  initialAdmins: AdminUserProfile[];
}

export function AdminDashboard({
  isDemoMode,
  userId,
  userEmail,
  adminRole,
  adminRombel,
  initialSettings,
  initialMembers,
  initialWorks,
  initialGuestbook,
  initialSchools,
  initialTimeline,
  initialSchedules,
  initialAnnouncements,
  initialMentors,
  initialGallery,
  initialActivityLogs,
  initialAdmins,
}: AdminDashboardProps) {
  const isSuperadmin = adminRole === "superadmin";
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>(isSuperadmin ? "moderation" : "gallery");
  const [toast, setToast] = useState<string>("");

  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [works, setWorks] = useState<WorkItem[]>(initialWorks);
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>(initialGuestbook);
  const [schools, setSchools] = useState<PplSchool[]>(initialSchools);
  const [timeline, setTimeline] = useState<TimelineEvent[]>(initialTimeline);
  const [schedules, setSchedules] = useState<AcademicSchedule[]>(initialSchedules);
  const [announcements, setAnnouncements] =
    useState<AcademicAnnouncement[]>(initialAnnouncements);
  const [mentors, setMentors] = useState<Mentor[]>(initialMentors);
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);
  const [activityLogs, setActivityLogs] =
    useState<AdminActivityLog[]>(initialActivityLogs);

  // Filter & UX states
  const [memberSearch, setMemberSearch] = useState("");
  const [memberRombelFilter, setMemberRombelFilter] = useState<"ALL" | Rombel>(
    isSuperadmin ? "ALL" : adminRombel || "A"
  );
  const [memberSchoolFilter, setMemberSchoolFilter] = useState<string>("ALL");
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberEditForm, setMemberEditForm] = useState<{
    full_name: string;
    rombel: Rombel;
    status: ModerationStatus;
  }>({ full_name: "", rombel: "A", status: "approved" });
  const [announcementFilter, setAnnouncementFilter] = useState<
    "all" | "Pengumuman" | "Tautan Penting" | "internal"
  >("all");
  const [logFilter, setLogFilter] = useState<"all" | "class_admin" | "superadmin">("all");

  // Edit IDs for inline edit mode
  const [editSchoolId, setEditSchoolId] = useState<string | null>(null);
  const [editScheduleId, setEditScheduleId] = useState<string | null>(null);
  const [editAnnouncementId, setEditAnnouncementId] = useState<string | null>(null);
  const [editMentorId, setEditMentorId] = useState<string | null>(null);
  const [editTimelineId, setEditTimelineId] = useState<string | null>(null);

  // Forms State
  const [schoolForm, setSchoolForm] = useState({
    name: "",
    level: "SMK" as SchoolLevel,
    address: "",
    dpl_name: "",
    latitude: "-6.9034",
    longitude: "107.6186",
  });
  const [scheduleForm, setScheduleForm] = useState({
    rombel: (isSuperadmin ? "A" : adminRombel || "A") as Rombel,
    day_of_week: "Senin" as DayOfWeek,
    start_time: "08:00",
    end_time: "10:30",
    course_name: "",
    lecturer: "",
    room: "",
  });
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    category: "Pengumuman" as "Pengumuman" | "Tautan Penting",
    url: "",
    is_internal: false,
    is_pinned: false,
    link_group: "",
    sort_order: 0,
  });
  const [mentorForm, setMentorForm] = useState({
    full_name: "",
    role: "Dosen UPI" as MentorRole,
    institution: "Universitas Pendidikan Indonesia",
    note: "",
  });
  const [timelineForm, setTimelineForm] = useState({
    title: "",
    phase: "Semester 1",
    event_date: "",
    description: "",
    status: "upcoming" as TimelineStatus,
  });
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [newGallery, setNewGallery] = useState({
    title: "",
    category: "Perkuliahan" as GalleryCategory,
    rombel: (isSuperadmin ? "Angkatan" : adminRombel || "A") as GalleryRombel,
    caption: "",
    event_date: "",
    image_url: "",
  });

  const logActivity = async (
    action: string,
    targetTable: string,
    targetLabel: string,
    details = ""
  ) => {
    const entry = {
      actor_id: isDemoMode ? null : userId,
      actor_email: userEmail,
      actor_role: adminRole,
      actor_rombel: adminRombel,
      action,
      target_table: targetTable,
      target_label: targetLabel,
      details,
    };
    if (isDemoMode) {
      setActivityLogs((prev) => [
        { ...entry, id: `log-${Date.now()}`, created_at: new Date().toISOString() },
        ...prev,
      ]);
      return;
    }
    try {
      const supabase = createClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("admin_activity_logs")
        .insert(entry)
        .select()
        .single();
      if (data) {
        setActivityLogs((prev) => [data as AdminActivityLog, ...prev]);
      }
    } catch {
      // non-blocking audit log
    }
  };
  const [existingGalleryUrls, setExistingGalleryUrls] = useState<string[]>([]);
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    table:
      | "members"
      | "works"
      | "guestbook"
      | "ppl_schools"
      | "timeline_events"
      | "academic_schedules"
      | "academic_announcements"
      | "mentors"
      | "gallery_items";
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  async function uploadToStorage(
    file: File,
    folder: string,
    maxWidth = 1800
  ): Promise<string> {
    const supabase = createClient();
    if (!supabase) throw new Error("Supabase belum terhubung.");
    const compressed = await compressImage(file, {
      maxWidth,
      maxHeight: maxWidth,
      quality: 0.84,
    });
    const ext = compressed.name.split(".").pop() || "webp";
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage
      .from("uploads")
      .upload(path, compressed, { contentType: compressed.type });
    if (error) throw new Error(error.message);
    return supabase.storage.from("uploads").getPublicUrl(path).data.publicUrl;
  }

  // ---- Moderation Handlers ----
  const approveMember = async (m: Member) => {
    if (m.target_member_id) {
      const existing = members.find((x) => x.id === m.target_member_id);
      const mergedPayload = {
        full_name: m.full_name,
        nickname: m.nickname,
        rombel: m.rombel,
        photo_url: m.photo_url || existing?.photo_url || null,
        ppl_school_id: m.ppl_school_id ?? existing?.ppl_school_id ?? null,
        specialties:
          m.specialties?.length > 0
            ? m.specialties
            : existing?.specialties || [],
        open_to_collaborate: m.open_to_collaborate,
        quote: m.quote || existing?.quote || "",
        bio: m.bio || existing?.bio || "",
        cv_url: m.cv_url || existing?.cv_url || null,
        portfolio_url: m.portfolio_url || existing?.portfolio_url || null,
        linkedin_url: m.linkedin_url || existing?.linkedin_url || null,
        github_url: m.github_url || existing?.github_url || null,
        instagram_url: m.instagram_url || existing?.instagram_url || null,
        status: "approved" as const,
      };

      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error: updErr } = await supabase
          .from("members")
          .update(mergedPayload)
          .eq("id", m.target_member_id);
        if (updErr) return notify(`Error update profil: ${updErr.message}`);

        const { error: delErr } = await supabase
          .from("members")
          .delete()
          .eq("id", m.id);
        if (delErr) return notify(`Error hapus antrean: ${delErr.message}`);
      }

      setMembers((prev) =>
        prev
          .filter((x) => x.id !== m.id)
          .map((x) =>
            x.id === m.target_member_id ? { ...x, ...mergedPayload } : x
          )
      );
      notify("Profil berhasil diperbarui & digabungkan tanpa duplikat!");
      return;
    }

    await updateStatus("members", m.id, "approved");
  };

  const updateStatus = async (
    table: "members" | "works" | "guestbook",
    id: string,
    status: ModerationStatus
  ) => {
    if (!isDemoMode) {
      const supabase = createClient()!;
      const { error } = await supabase.from(table).update({ status }).eq("id", id);
      if (error) return notify(`Error: ${error.message}`);
    }
    if (table === "members")
      setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    if (table === "works")
      setWorks((prev) => prev.map((w) => (w.id === id ? { ...w, status } : w)));
    if (table === "guestbook")
      setGuestbook((prev) => prev.map((g) => (g.id === id ? { ...g, status } : g)));
    const itemLabel =
      table === "members"
        ? members.find((x) => x.id === id)?.full_name || id
        : table === "works"
        ? works.find((x) => x.id === id)?.title || id
        : guestbook.find((x) => x.id === id)?.sender_name || id;
    void logActivity(status === "approved" ? "approve" : "reject", table, itemLabel);
    notify(`Status diperbarui menjadi "${status}".`);
  };

  const deleteRow = (
    table:
      | "members"
      | "works"
      | "guestbook"
      | "ppl_schools"
      | "timeline_events"
      | "academic_schedules"
      | "academic_announcements"
      | "mentors"
      | "gallery_items",
    id: string
  ) => {
    let label = "data ini";
    if (table === "members")
      label = members.find((x) => x.id === id)?.full_name || "anggota ini";
    else if (table === "works")
      label = works.find((x) => x.id === id)?.title || "karya ini";
    else if (table === "guestbook")
      label = `pesan dari ${guestbook.find((x) => x.id === id)?.sender_name || "pengirim"}`;
    else if (table === "ppl_schools")
      label = schools.find((x) => x.id === id)?.name || "sekolah PPL ini";
    else if (table === "timeline_events")
      label = timeline.find((x) => x.id === id)?.title || "tahapan timeline ini";
    else if (table === "academic_schedules")
      label = schedules.find((x) => x.id === id)?.course_name || "jadwal ini";
    else if (table === "academic_announcements")
      label = announcements.find((x) => x.id === id)?.title || "pengumuman ini";
    else if (table === "mentors")
      label = mentors.find((x) => x.id === id)?.full_name || "pembimbing ini";
    else if (table === "gallery_items")
      label = gallery.find((x) => x.id === id)?.title || "foto galeri ini";

    setPendingDelete({ table, id, label });
  };

  const confirmDeleteRow = async () => {
    if (!pendingDelete) return;
    const { table, id } = pendingDelete;
    setDeleting(true);
    try {
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error } = await supabase.from(table).delete().eq("id", id);
        if (error) return notify(`Error: ${error.message}`);
      }
      if (table === "members") setMembers((p) => p.filter((x) => x.id !== id));
      if (table === "works") setWorks((p) => p.filter((x) => x.id !== id));
      if (table === "guestbook") setGuestbook((p) => p.filter((x) => x.id !== id));
      if (table === "ppl_schools") setSchools((p) => p.filter((x) => x.id !== id));
      if (table === "timeline_events") setTimeline((p) => p.filter((x) => x.id !== id));
      if (table === "academic_schedules") setSchedules((p) => p.filter((x) => x.id !== id));
      if (table === "academic_announcements")
        setAnnouncements((p) => p.filter((x) => x.id !== id));
      if (table === "mentors") setMentors((p) => p.filter((x) => x.id !== id));
      if (table === "gallery_items") setGallery((p) => p.filter((x) => x.id !== id));
      void logActivity("delete", table, pendingDelete.label);
      notify("Data berhasil dihapus.");
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  // ---- Site Settings Save ----
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      let heroUrl = settings.hero_image_url;
      if (heroFile && !isDemoMode) {
        notify("Mengonversi & mengunggah foto kelas...");
        heroUrl = await uploadToStorage(heroFile, "hero", 2000);
      }
      const updated = { ...settings, hero_image_url: heroUrl };
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { submission_code, ...publicSettings } = updated;
        const { error } = await supabase
          .from("site_settings")
          .upsert({ ...publicSettings, submission_code: "", id: 1 });
        if (error) throw error;

        if (submission_code && submission_code.trim()) {
          const { error: secErr } = await supabase
            .from("app_secrets")
            .upsert({ id: 1, submission_code: submission_code.trim() });
          if (secErr) throw secErr;
        }
      }
      setSettings(updated);
      setHeroFile(null);
      notify("Pengaturan situs & foto hero berhasil disimpan!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan pengaturan.");
    } finally {
      setSavingSettings(false);
    }
  };

  // ---- Save School (Create / Update) ----
  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: schoolForm.name.trim(),
      level: schoolForm.level,
      address: schoolForm.address.trim(),
      dpl_name: schoolForm.dpl_name.trim(),
      latitude: parseFloat(schoolForm.latitude),
      longitude: parseFloat(schoolForm.longitude),
      photo_url: null,
    };
    if (editSchoolId) {
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error } = await supabase
          .from("ppl_schools")
          .update(payload)
          .eq("id", editSchoolId);
        if (error) return notify(`Error: ${error.message}`);
      }
      setSchools((p) =>
        p.map((s) => (s.id === editSchoolId ? { ...s, ...payload } : s))
      );
      setEditSchoolId(null);
      notify("Data sekolah PPL diperbarui!");
    } else {
      if (isDemoMode) {
        setSchools((p) => [...p, { ...payload, id: `demo-${Date.now()}` }]);
      } else {
        const supabase = createClient()!;
        const { data, error } = await supabase
          .from("ppl_schools")
          .insert(payload)
          .select()
          .single();
        if (error) return notify(`Error: ${error.message}`);
        setSchools((p) => [...p, data as PplSchool]);
      }
      notify("Sekolah mitra PPL ditambahkan!");
    }
    setSchoolForm({
      name: "",
      level: "SMK",
      address: "",
      dpl_name: "",
      latitude: "-6.9034",
      longitude: "107.6186",
    });
  };

  // ---- Save Schedule (Create / Update) ----
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editScheduleId) {
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error } = await supabase
          .from("academic_schedules")
          .update(scheduleForm)
          .eq("id", editScheduleId);
        if (error) return notify(`Error: ${error.message}`);
      }
      setSchedules((p) =>
        p.map((s) => (s.id === editScheduleId ? { ...s, ...scheduleForm } : s))
      );
      setEditScheduleId(null);
      notify("Jadwal kuliah diperbarui!");
    } else {
      const payload = {
        ...scheduleForm,
        semester: 1 as const,
        sort_order: schedules.length + 1,
      };
      if (isDemoMode) {
        setSchedules((p) => [...p, { ...payload, id: `sc-${Date.now()}` }]);
      } else {
        const supabase = createClient()!;
        const { data, error } = await supabase
          .from("academic_schedules")
          .insert(payload)
          .select()
          .single();
        if (error) return notify(`Error: ${error.message}`);
        setSchedules((p) => [...p, data as AcademicSchedule]);
      }
      void logActivity(
        "create",
        "academic_schedules",
        `Kelas ${scheduleForm.rombel}: ${scheduleForm.course_name}`
      );
      notify("Jadwal kuliah ditambahkan!");
    }
    setScheduleForm({
      ...scheduleForm,
      course_name: "",
      lecturer: "",
      room: "",
    });
  };

  // ---- Save Announcement (Create / Update) ----
  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveCategory = isSuperadmin ? announcementForm.category : "Pengumuman";
    const effectiveInternal = isSuperadmin ? announcementForm.is_internal : false;
    const payload = {
      title: announcementForm.title.trim(),
      content: announcementForm.content.trim(),
      category: effectiveCategory,
      url: announcementForm.url.trim() || null,
      is_internal: effectiveInternal,
      is_pinned: announcementForm.is_pinned,
      link_group:
        effectiveCategory === "Tautan Penting"
          ? announcementForm.link_group.trim() || null
          : null,
      sort_order: Number(announcementForm.sort_order) || 0,
    };
    if (editAnnouncementId) {
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error } = await supabase
          .from("academic_announcements")
          .update(payload)
          .eq("id", editAnnouncementId);
        if (error) return notify(`Error: ${error.message}`);
      }
      setAnnouncements((p) =>
        p.map((a) => (a.id === editAnnouncementId ? { ...a, ...payload } : a))
      );
      setEditAnnouncementId(null);
      void logActivity("update", "academic_announcements", payload.title);
      notify("Pengumuman / tautan diperbarui!");
    } else {
      if (isDemoMode) {
        setAnnouncements((p) => [
          {
            ...payload,
            id: `an-${Date.now()}`,
            published_at: new Date().toISOString(),
            created_by: userId,
          },
          ...p,
        ]);
      } else {
        const supabase = createClient()!;
        const { data, error } = await supabase
          .from("academic_announcements")
          .insert({ ...payload, created_by: userId })
          .select()
          .single();
        if (error) return notify(`Error: ${error.message}`);
        setAnnouncements((p) => [data as AcademicAnnouncement, ...p]);
      }
      void logActivity("create", "academic_announcements", payload.title);
      notify("Pengumuman / tautan ditambahkan!");
    }
    setAnnouncementForm({
      title: "",
      content: "",
      category: "Pengumuman",
      url: "",
      is_internal: false,
      is_pinned: false,
      link_group: "",
      sort_order: 0,
    });
  };

  // ---- Timeline Status & Create / Update ----
  const handleTimelineStatus = async (id: string, status: TimelineStatus) => {
    if (!isDemoMode) {
      const supabase = createClient()!;
      const { error } = await supabase
        .from("timeline_events")
        .update({ status })
        .eq("id", id);
      if (error) return notify(`Error: ${error.message}`);
    }
    setTimeline((p) => p.map((t) => (t.id === id ? { ...t, status } : t)));
    notify("Status timeline diperbarui!");
  };

  const handleSaveTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editTimelineId) {
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error } = await supabase
          .from("timeline_events")
          .update(timelineForm)
          .eq("id", editTimelineId);
        if (error) return notify(`Error: ${error.message}`);
      }
      setTimeline((p) =>
        p.map((t) => (t.id === editTimelineId ? { ...t, ...timelineForm } : t))
      );
      setEditTimelineId(null);
      notify("Agenda timeline diperbarui!");
    } else {
      const payload = {
        ...timelineForm,
        image_url: null,
        sort_order: timeline.length + 1,
      };
      if (isDemoMode) {
        setTimeline((p) => [...p, { ...payload, id: `tl-${Date.now()}` }]);
      } else {
        const supabase = createClient()!;
        const { data, error } = await supabase
          .from("timeline_events")
          .insert(payload)
          .select()
          .single();
        if (error) return notify(`Error: ${error.message}`);
        setTimeline((p) => [...p, data as TimelineEvent]);
      }
      notify("Agenda timeline ditambahkan!");
    }
    setTimelineForm({
      title: "",
      phase: "Semester 1",
      event_date: "",
      description: "",
      status: "upcoming",
    });
  };

  // ---- Save Mentor (Create / Update) ----
  const handleSaveMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editMentorId) {
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error } = await supabase
          .from("mentors")
          .update(mentorForm)
          .eq("id", editMentorId);
        if (error) return notify(`Error: ${error.message}`);
      }
      setMentors((p) =>
        p.map((m) => (m.id === editMentorId ? { ...m, ...mentorForm } : m))
      );
      setEditMentorId(null);
      notify("Data Dosen / Guru Pamong diperbarui!");
    } else {
      const payload = {
        ...mentorForm,
        photo_url: null,
        sort_order: mentors.length + 1,
      };
      if (isDemoMode) {
        setMentors((p) => [...p, { ...payload, id: `mt-${Date.now()}` }]);
      } else {
        const supabase = createClient()!;
        const { data, error } = await supabase
          .from("mentors")
          .insert(payload)
          .select()
          .single();
        if (error) return notify(`Error: ${error.message}`);
        setMentors((p) => [...p, data as Mentor]);
      }
      notify("Data Dosen / Guru Pamong ditambahkan!");
    }
    setMentorForm({
      full_name: "",
      role: "Dosen UPI",
      institution: "Universitas Pendidikan Indonesia",
      note: "",
    });
  };

  // ---- Add / Edit Gallery (Multi-Foto & Liputan) ----
  const resetGalleryForm = () => {
    setEditingGalleryId(null);
    setNewGallery({
      title: "",
      category: "Perkuliahan",
      rombel: (isSuperadmin ? "Angkatan" : adminRombel || "A") as GalleryRombel,
      caption: "",
      event_date: "",
      image_url: "",
    });
    setExistingGalleryUrls([]);
    setGalleryFiles([]);
  };

  const startEditGallery = (g: GalleryItem) => {
    setEditingGalleryId(g.id);
    setNewGallery({
      title: g.title,
      category: g.category,
      rombel: (g.rombel || (isSuperadmin ? "Angkatan" : adminRombel || "A")) as GalleryRombel,
      caption: g.caption || "",
      event_date: g.event_date || "",
      image_url: "",
    });
    setExistingGalleryUrls(getGalleryImages(g));
    setGalleryFiles([]);
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      if (galleryFiles.length > 0 && !isDemoMode) {
        for (const file of galleryFiles) {
          const url = await uploadToStorage(file, "gallery", 1600);
          uploadedUrls.push(url);
        }
      }

      const pastedUrls = newGallery.image_url
        .split(/[\n,]+/)
        .map((u) => u.trim())
        .filter(Boolean);

      const allUrls = Array.from(
        new Set([...existingGalleryUrls, ...uploadedUrls, ...pastedUrls])
      );

      if (allUrls.length === 0) {
        allUrls.push("/images/gallery-class.svg");
      }

      const effectiveRombel: GalleryRombel = isSuperadmin
        ? newGallery.rombel
        : ((adminRombel || "A") as GalleryRombel);

      const payload = {
        title: newGallery.title.trim(),
        category: newGallery.category,
        rombel: effectiveRombel,
        caption: newGallery.caption.trim(),
        event_date: newGallery.event_date.trim(),
        image_url: allUrls[0],
        image_urls: allUrls,
      };

      if (editingGalleryId) {
        if (isDemoMode) {
          setGallery((p) =>
            p.map((x) => (x.id === editingGalleryId ? { ...x, ...payload } : x))
          );
        } else {
          const supabase = createClient()!;
          const { data, error } = await supabase
            .from("gallery_items")
            .update(payload)
            .eq("id", editingGalleryId)
            .select()
            .single();
          if (error) throw error;
          setGallery((p) =>
            p.map((x) => (x.id === editingGalleryId ? (data as GalleryItem) : x))
          );
        }
        void logActivity(
          "update",
          "gallery_items",
          payload.title,
          `Rombel: ${effectiveRombel} • ${allUrls.length} foto`
        );
        notify("Momen galeri & liputan diperbarui!");
      } else {
        if (isDemoMode) {
          setGallery((p) => [
            { ...payload, id: `g-${Date.now()}`, created_by: userId },
            ...p,
          ]);
        } else {
          const supabase = createClient()!;
          const { data, error } = await supabase
            .from("gallery_items")
            .insert({ ...payload, created_by: userId })
            .select()
            .single();
          if (error) throw error;
          setGallery((p) => [data as GalleryItem, ...p]);
        }
        void logActivity(
          "create",
          "gallery_items",
          payload.title,
          `Rombel: ${effectiveRombel} • ${allUrls.length} foto`
        );
        notify("Momen galeri & liputan ditambahkan!");
      }

      resetGalleryForm();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal upload galeri.");
    } finally {
      setUploadingGallery(false);
    }
  };

  // ---- Assign Member School / Toggle Featured Work ----
  const handleAssignSchool = async (memberId: string, schoolId: string) => {
    const val = schoolId || null;
    if (!isDemoMode) {
      const supabase = createClient()!;
      const { error } = await supabase
        .from("members")
        .update({ ppl_school_id: val })
        .eq("id", memberId);
      if (error) return notify(`Error: ${error.message}`);
    }
    setMembers((p) =>
      p.map((m) => (m.id === memberId ? { ...m, ppl_school_id: val } : m))
    );
    notify("Sekolah PPL anggota diperbarui!");
  };

  const handleToggleFeaturedWork = async (work: WorkItem) => {
    const next = !work.is_featured;
    if (!isDemoMode) {
      const supabase = createClient()!;
      const { error } = await supabase
        .from("works")
        .update({ is_featured: next })
        .eq("id", work.id);
      if (error) return notify(`Error: ${error.message}`);
    }
    setWorks((p) =>
      p.map((w) => (w.id === work.id ? { ...w, is_featured: next } : w))
    );
    notify(next ? "Ditandai sebagai Sorotan!" : "Dihapus dari Sorotan.");
  };

  const handleSaveMemberEdit = async (memberId: string) => {
    const payload = {
      full_name: memberEditForm.full_name.trim(),
      rombel: isSuperadmin ? memberEditForm.rombel : adminRombel || memberEditForm.rombel,
      status: memberEditForm.status,
    };
    if (!payload.full_name) return notify("Nama tidak boleh kosong.");
    if (!isDemoMode) {
      const supabase = createClient()!;
      const { error } = await supabase
        .from("members")
        .update(payload)
        .eq("id", memberId);
      if (error) return notify(`Error: ${error.message}`);
    }
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, ...payload } : m))
    );
    setEditingMemberId(null);
    void logActivity("update", "members", payload.full_name, `Kelas ${payload.rombel} • ${payload.status}`);
    notify("Data anggota diperbarui!");
  };

  const handleExportMembersCsv = (rows: Member[]) => {
    const schoolById = new Map(schools.map((s) => [s.id, s.name]));
    const header = ["No", "Nama Lengkap", "Kelas", "Sekolah PPL", "Status"];
    const csvRows = [
      header.join(","),
      ...rows.map((m, idx) =>
        [
          idx + 1,
          `"${(m.full_name || "").replace(/"/g, '""')}"`,
          `"Kelas ${m.rombel}"`,
          `"${(m.ppl_school_id ? schoolById.get(m.ppl_school_id) || "" : "").replace(/"/g, '""')}"`,
          `"${m.status}"`,
        ].join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anggota-ppg-${isSuperadmin ? "semua" : `kelas-${adminRombel}`}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scopedMembers = isSuperadmin
    ? members
    : members.filter((m) => m.rombel === adminRombel);
  const scopedWorks = isSuperadmin
    ? works
    : works.filter((w) => w.rombel === adminRombel);
  const scopedSchedules = isSuperadmin
    ? schedules
    : schedules.filter((s) => s.rombel === adminRombel);
  const scopedAnnouncements = isSuperadmin
    ? announcements
    : announcements.filter((a) => a.category === "Pengumuman" && !a.is_internal);

  const pendingMembers = scopedMembers.filter((m) => m.status === "pending");
  const pendingWorks = scopedWorks.filter((w) => w.status === "pending");
  const pendingGuestbook = isSuperadmin
    ? guestbook.filter((g) => g.status === "pending")
    : [];
  const totalPending =
    pendingMembers.length + pendingWorks.length + pendingGuestbook.length;

  const inputCls =
    "w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-upi-500";
  const labelCls =
    "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1";

  const ALL_TABS: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    superadminOnly?: boolean;
  }[] = [
    { id: "moderation", label: "Moderasi", icon: ShieldCheck, badge: totalPending },
    { id: "settings", label: "Pengaturan & Hero", icon: Settings, superadminOnly: true },
    { id: "academic", label: "Jadwal & Info", icon: Calendar },
    { id: "schools", label: "Sekolah PPL", icon: MapPin, superadminOnly: true },
    { id: "timeline", label: "Timeline", icon: Clock, superadminOnly: true },
    { id: "mentors", label: "Dosen & GP", icon: GraduationCap, superadminOnly: true },
    { id: "gallery", label: "Galeri", icon: ImageIcon },
    { id: "members", label: "Anggota & Karya", icon: Users },
    {
      id: "activity",
      label: "Log Aktivitas",
      icon: Activity,
      badge: activityLogs.filter((l) => l.actor_role === "class_admin").length || undefined,
      superadminOnly: true,
    },
  ];
  const TABS = isSuperadmin ? ALL_TABS : ALL_TABS.filter((t) => !t.superadminOnly);

  return (
    <div className="min-h-screen bg-[#F7F7F5] dark:bg-slate-950">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-upi-600 to-upi-800 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  Admin Panel • {settings.site_name}
                </h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    isSuperadmin
                      ? "bg-upi-100 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300"
                      : "bg-tech-100 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300"
                  }`}
                >
                  {isSuperadmin ? "SUPERADMIN" : `ADMIN KELAS ${adminRombel || "?"}`}
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-500">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lihat Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-slate-800 text-white hover:bg-upi-600 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isDemoMode && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Mode Preview Lokal (Tanpa Supabase):</strong> Perubahan hanya
              sementara di memori browser. Isi <code>.env.local</code> untuk menyimpan
              permanen.
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-slate-900 text-white text-sm font-semibold shadow-2xl border border-white/10">
            {toast}
          </div>
        )}

        {/* Navigation Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  active
                    ? "bg-upi-600 text-white shadow-sm"
                    : "glass-card text-slate-700 dark:text-slate-300 hover:border-upi-300"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
                {typeof t.badge === "number" && t.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-400 text-slate-950 font-extrabold">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ============================================================
            TAB 1: MODERASI PENDING
        ============================================================ */}
        {tab === "moderation" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Menunggu Moderasi", val: totalPending, color: "text-amber-600" },
                { label: "Total Anggota", val: members.length, color: "text-upi-600" },
                { label: "Total Karya", val: works.length, color: "text-tech-600" },
                { label: "Sekolah PPL", val: schools.length, color: "text-emerald-600" },
              ].map((s) => (
                <div key={s.label} className="glass-card rounded-2xl p-5">
                  <p className="text-xs font-mono text-slate-500">{s.label}</p>
                  <p className={`mt-1 text-3xl font-extrabold font-mono ${s.color}`}>
                    {s.val}
                  </p>
                </div>
              ))}
            </div>

            {totalPending === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center">
                <Check className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                <h2 className="font-bold text-lg text-slate-900 dark:text-white">
                  Semua Antrean Moderasi Bersih!
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Kiriman baru dari mahasiswa angkatan melalui halaman /submit akan
                  muncul di sini.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingMembers.map((m) => (
                  <div
                    key={m.id}
                    className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      {m.photo_url && (
                        <img
                          src={m.photo_url}
                          alt={m.full_name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                      )}
                      <div>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                            m.target_member_id
                              ? "bg-tech-50 text-tech-700"
                              : "bg-upi-50 text-upi-700"
                          }`}
                        >
                          {m.target_member_id
                            ? `UPDATE PROFIL (ANTI-DUPLIKAT) • KELAS ${m.rombel}`
                            : `PROFIL ANGGOTA BARU • KELAS ${m.rombel}`}
                        </span>
                        <h3 className="mt-1 font-bold text-slate-900 dark:text-white">
                          {m.full_name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {m.quote || m.bio || "Melengkapi data profil / foto / tautan"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => approveMember(m)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <Check className="w-3.5 h-3.5" />{" "}
                        {m.target_member_id ? "Setujui & Gabungkan" : "Setujui"}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus("members", m.id, "rejected")}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700"
                      >
                        <X className="w-3.5 h-3.5" /> Tolak
                      </button>
                    </div>
                  </div>
                ))}

                {pendingWorks.map((w) => (
                  <div
                    key={w.id}
                    className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-tech-50 text-tech-700">
                        KARYA • {w.category}
                      </span>
                      <h3 className="mt-1 font-bold text-slate-900 dark:text-white">
                        {w.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {w.author_name} • {w.description}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateStatus("works", w.id, "approved")}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <Check className="w-3.5 h-3.5" /> Setujui
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus("works", w.id, "rejected")}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700"
                      >
                        <X className="w-3.5 h-3.5" /> Tolak
                      </button>
                    </div>
                  </div>
                ))}

                {pendingGuestbook.map((g) => (
                  <div
                    key={g.id}
                    className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700">
                        KESAN &amp; PESAN • {g.role}
                      </span>
                      <h3 className="mt-1 font-bold text-slate-900 dark:text-white">
                        {g.sender_name}
                      </h3>
                      <p className="text-xs text-slate-500">&ldquo;{g.message}&rdquo;</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateStatus("guestbook", g.id, "approved")}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <Check className="w-3.5 h-3.5" /> Setujui
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus("guestbook", g.id, "rejected")}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700"
                      >
                        <X className="w-3.5 h-3.5" /> Tolak
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 2: PENGATURAN SITUS & FOTO HERO KELAS
        ============================================================ */}
        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="glass-card rounded-3xl p-6 sm:p-8 max-w-3xl space-y-5"
          >
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Pengaturan Identitas, Foto Hero Kelas &amp; Kode Akses
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Nama / Brand Angkatan</label>
                <input
                  type="text"
                  value={settings.site_name}
                  onChange={(e) =>
                    setSettings({ ...settings, site_name: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Label Gelombang / Tahun</label>
                <input
                  type="text"
                  value={settings.cohort_label}
                  onChange={(e) =>
                    setSettings({ ...settings, cohort_label: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Slogan / Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) =>
                  setSettings({ ...settings, tagline: e.target.value })
                }
                className={inputCls}
              />
            </div>

            {/* Preview Foto Hero Saat Ini */}
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
              <div className="relative h-44 sm:h-52">
                <img
                  src={settings.hero_image_url || "/images/hero-class.svg"}
                  alt="Preview Foto Hero"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/60 text-white text-[11px] font-mono">
                  Preview Foto Hero Aktif
                </div>
              </div>
              {settings.hero_image_url?.toLowerCase().endsWith(".heic") && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-xs">
                  <strong>Catatan:</strong> File <code>.HEIC</code> bawaan iPhone tidak
                  bisa tampil di Chrome/Windows. Upload ulang foto kamu sekarang — sistem
                  akan otomatis mengonversinya ke <strong>WebP</strong> agar tampil di
                  semua browser!
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>
                  Upload Foto Kelas (JPG / PNG / WebP / HEIC iPhone • Auto-Kompres)
                </label>
                <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer text-xs">
                  <Upload className="w-4 h-4 text-upi-500" />
                  <span className="truncate">
                    {heroFile ? heroFile.name : "Pilih foto kelas baru..."}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.heic,.heif"
                    onChange={(e) => setHeroFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
              <div>
                <label className={labelCls}>Atau URL Foto Hero</label>
                <input
                  type="text"
                  value={settings.hero_image_url || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, hero_image_url: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Status Fase Aktif</label>
              <input
                type="text"
                value={settings.current_phase}
                onChange={(e) =>
                  setSettings({ ...settings, current_phase: e.target.value })
                }
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Kode Akses Form /submit &amp; Internal</label>
                <input
                  type="text"
                  value={settings.submission_code}
                  onChange={(e) =>
                    setSettings({ ...settings, submission_code: e.target.value })
                  }
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>Instagram Angkatan</label>
                <input
                  type="url"
                  value={settings.instagram_url || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, instagram_url: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Email Kontak</label>
                <input
                  type="email"
                  value={settings.email || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, email: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Pengaturan Footer
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Teks yang tampil di bagian bawah seluruh halaman publik (selain Brand, Tagline, Instagram, dan Email di atas).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Nama Universitas / Institusi</label>
                  <input
                    type="text"
                    value={settings.university}
                    onChange={(e) =>
                      setSettings({ ...settings, university: e.target.value })
                    }
                    placeholder="Universitas Pendidikan Indonesia"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tahun Copyright Footer</label>
                  <input
                    type="text"
                    value={settings.footer_copyright ?? "2026–2027"}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        footer_copyright: e.target.value,
                      })
                    }
                    placeholder="2026–2027"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Keterangan / Catatan Portal di Footer</label>
                <input
                  type="text"
                  value={
                    settings.footer_note ??
                    "Portal Angkatan Mahasiswa — Inisiatif Mahasiswa PPG Calon Guru Informatika dan PPLG UPI"
                  }
                  onChange={(e) =>
                    setSettings({ ...settings, footer_note: e.target.value })
                  }
                  placeholder="Portal Angkatan Mahasiswa — Inisiatif Mahasiswa..."
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>
                  Teks Kredit Bawah (setelah &ldquo;Dibangun dengan ♥ ...&rdquo;)
                </label>
                <input
                  type="text"
                  value={
                    settings.footer_credit ??
                    "oleh Calon Guru Informatika dan PPLG Bumi Siliwangi"
                  }
                  onChange={(e) =>
                    setSettings({ ...settings, footer_credit: e.target.value })
                  }
                  placeholder="oleh Calon Guru Informatika dan PPLG Bumi Siliwangi"
                  className={inputCls}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 disabled:opacity-60 text-white transition-colors"
            >
              {savingSettings
                ? "Mengonversi & Menyimpan..."
                : "Simpan Pengaturan Situs"}
            </button>
          </form>
        )}

        {/* ============================================================
            TAB 3: JADWAL KULIAH & PENGUMUMAN AKADEMIK (DENGAN EDIT)
        ============================================================ */}
        {tab === "academic" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Jadwal */}
            <div className="space-y-4">
              <form
                onSubmit={handleSaveSchedule}
                className="glass-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    {editScheduleId ? (
                      <Pencil className="w-4 h-4 text-amber-600" />
                    ) : (
                      <Plus className="w-4 h-4 text-upi-600" />
                    )}
                    {editScheduleId ? "Edit Jadwal Kuliah" : "Tambah Jadwal Kuliah"}
                  </h3>
                  {editScheduleId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditScheduleId(null);
                        setScheduleForm({
                          rombel: "A",
                          day_of_week: "Senin",
                          start_time: "08:00",
                          end_time: "10:30",
                          course_name: "",
                          lecturer: "",
                          room: "",
                        });
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-900"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={isSuperadmin ? scheduleForm.rombel : adminRombel || "A"}
                    disabled={!isSuperadmin}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        rombel: e.target.value as Rombel,
                      })
                    }
                    className={`${inputCls} disabled:opacity-70`}
                  >
                    <option value="A">Kelas A</option>
                    <option value="B">Kelas B</option>
                  </select>
                  <select
                    value={scheduleForm.day_of_week}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        day_of_week: e.target.value as DayOfWeek,
                      })
                    }
                    className={inputCls}
                  >
                    {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={scheduleForm.start_time}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, start_time: e.target.value })
                    }
                    placeholder="Mulai (08:00)"
                    className={inputCls}
                  />
                  <input
                    type="text"
                    required
                    value={scheduleForm.end_time}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, end_time: e.target.value })
                    }
                    placeholder="Selesai (10:30)"
                    className={inputCls}
                  />
                </div>
                <input
                  type="text"
                  required
                  value={scheduleForm.course_name}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, course_name: e.target.value })
                  }
                  placeholder="Nama Mata Kuliah"
                  className={inputCls}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={scheduleForm.lecturer}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, lecturer: e.target.value })
                    }
                    placeholder="Dosen Pengampu"
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={scheduleForm.room}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, room: e.target.value })
                    }
                    placeholder="Ruangan / Lab"
                    className={inputCls}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
                >
                  {editScheduleId ? "Simpan Perubahan Jadwal" : "Tambah Jadwal"}
                </button>
              </form>

              <div className="space-y-2">
                {scopedSchedules.map((s) => (
                  <div
                    key={s.id}
                    className="glass-card rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-upi-600">
                        Kelas {s.rombel} • {s.day_of_week} ({s.start_time}–{s.end_time})
                      </span>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {s.course_name}
                      </p>
                      <p className="text-slate-500">
                        {s.lecturer} • {s.room}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => {
                          setEditScheduleId(s.id);
                          setScheduleForm({
                            rombel: s.rombel,
                            day_of_week: s.day_of_week,
                            start_time: s.start_time,
                            end_time: s.end_time,
                            course_name: s.course_name,
                            lecturer: s.lecturer,
                            room: s.room,
                          });
                        }}
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        title="Hapus"
                        onClick={() => deleteRow("academic_schedules", s.id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pengumuman & Tautan */}
            <div className="space-y-4">
              <form
                onSubmit={handleSaveAnnouncement}
                className="glass-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    {editAnnouncementId ? (
                      <Pencil className="w-4 h-4 text-amber-600" />
                    ) : (
                      <Plus className="w-4 h-4 text-tech-600" />
                    )}
                    {editAnnouncementId
                      ? "Edit Pengumuman / Tautan"
                      : "Tambah Pengumuman / Tautan"}
                  </h3>
                  {editAnnouncementId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditAnnouncementId(null);
                        setAnnouncementForm({
                          title: "",
                          content: "",
                          category: "Pengumuman",
                          url: "",
                          is_internal: false,
                          is_pinned: false,
                          link_group: "",
                          sort_order: 0,
                        });
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-900"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <select
                  value={announcementForm.category}
                  onChange={(e) =>
                    setAnnouncementForm({
                      ...announcementForm,
                      category: e.target.value as "Pengumuman" | "Tautan Penting",
                    })
                  }
                  className={inputCls}
                >
                  <option value="Pengumuman">Pengumuman</option>
                  {isSuperadmin && (
                    <option value="Tautan Penting">Tautan Penting</option>
                  )}
                </select>
                <input
                  type="text"
                  required
                  value={announcementForm.title}
                  onChange={(e) =>
                    setAnnouncementForm({ ...announcementForm, title: e.target.value })
                  }
                  placeholder="Judul Pengumuman / Nama Tautan"
                  className={inputCls}
                />
                <textarea
                  rows={2}
                  required
                  value={announcementForm.content}
                  onChange={(e) =>
                    setAnnouncementForm({
                      ...announcementForm,
                      content: e.target.value,
                    })
                  }
                  placeholder="Isi singkat..."
                  className={inputCls}
                />
                <input
                  type="text"
                  value={announcementForm.url}
                  onChange={(e) =>
                    setAnnouncementForm({ ...announcementForm, url: e.target.value })
                  }
                  placeholder="URL tautan (opsional, https://... atau /submit)"
                  className={inputCls}
                />
                {announcementForm.category === "Tautan Penting" && (
                  <div className="grid grid-cols-[1fr_6rem] gap-2">
                    <input
                      type="text"
                      list="link-group-options"
                      value={announcementForm.link_group}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          link_group: e.target.value,
                        })
                      }
                      placeholder="Kelompok (opsional, mis. Layanan Perpustakaan UPI)"
                      className={inputCls}
                    />
                    <datalist id="link-group-options">
                      {Array.from(
                        new Set(
                          announcements
                            .map((a) => a.link_group)
                            .filter((g): g is string => !!g)
                        )
                      ).map((g) => (
                        <option key={g} value={g} />
                      ))}
                    </datalist>
                    <input
                      type="number"
                      value={announcementForm.sort_order}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          sort_order: Number(e.target.value),
                        })
                      }
                      placeholder="Urutan"
                      title="Urutan tampil (kecil = lebih atas)"
                      className={inputCls}
                    />
                  </div>
                )}
                <div className="flex flex-wrap gap-4 text-xs">
                  {isSuperadmin && (
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={announcementForm.is_internal}
                        onChange={(e) =>
                          setAnnouncementForm({
                            ...announcementForm,
                            is_internal: e.target.checked,
                          })
                        }
                      />
                      Kunci dengan Kode Akses Angkatan (Internal)
                    </label>
                  )}
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={announcementForm.is_pinned}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          is_pinned: e.target.checked,
                        })
                      }
                    />
                    Sematkan (Pin)
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-tech-600 text-white hover:bg-tech-700"
                >
                  {editAnnouncementId ? "Simpan Perubahan" : "Publikasikan"}
                </button>
              </form>

              {isSuperadmin && (
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "all", label: `Semua (${scopedAnnouncements.length})` },
                      {
                        id: "Pengumuman",
                        label: `Pengumuman (${scopedAnnouncements.filter((a) => a.category === "Pengumuman" && !a.is_internal).length})`,
                      },
                      {
                        id: "Tautan Penting",
                        label: `Tautan (${scopedAnnouncements.filter((a) => a.category === "Tautan Penting" && !a.is_internal).length})`,
                      },
                      {
                        id: "internal",
                        label: `Internal (${scopedAnnouncements.filter((a) => a.is_internal).length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setAnnouncementFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        announcementFilter === f.id
                          ? "bg-tech-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                {scopedAnnouncements
                  .filter((a) => {
                    if (!isSuperadmin || announcementFilter === "all") return true;
                    if (announcementFilter === "internal") return a.is_internal;
                    return a.category === announcementFilter && !a.is_internal;
                  })
                  .map((a) => (
                  <div
                    key={a.id}
                    className="glass-card rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-tech-600">
                        {a.category} {a.is_internal ? "• INTERNAL" : ""}
                        {a.link_group ? ` • ${a.link_group}` : ""}
                      </span>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {a.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {(isSuperadmin || a.created_by === userId) ? (
                        <>
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => {
                              setEditAnnouncementId(a.id);
                              setAnnouncementForm({
                                title: a.title,
                                content: a.content,
                                category: a.category,
                                url: a.url || "",
                                is_internal: a.is_internal,
                                is_pinned: a.is_pinned,
                                link_group: a.link_group || "",
                                sort_order: a.sort_order ?? 0,
                              });
                            }}
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Hapus"
                            onClick={() => deleteRow("academic_announcements", a.id)}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400 px-2">
                          Hanya baca
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 4: SEKOLAH MITRA PPL (DENGAN EDIT)
        ============================================================ */}
        {tab === "schools" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveSchool}
              className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4 self-start"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base">
                  {editSchoolId ? "Edit Sekolah Mitra PPL" : "Tambah Sekolah Mitra PPL"}
                </h3>
                {editSchoolId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditSchoolId(null);
                      setSchoolForm({
                        name: "",
                        level: "SMK",
                        address: "",
                        dpl_name: "",
                        latitude: "-6.9034",
                        longitude: "107.6186",
                      });
                    }}
                    className="text-xs font-bold text-slate-500"
                  >
                    Batal
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Salin koordinat Latitude &amp; Longitude langsung dari klik kanan di
                Google Maps agar pin muncul akurat di Peta Sebaran PPL.
              </p>
              <div>
                <label className={labelCls}>Nama Sekolah *</label>
                <input
                  type="text"
                  required
                  value={schoolForm.name}
                  onChange={(e) =>
                    setSchoolForm({ ...schoolForm, name: e.target.value })
                  }
                  placeholder="Contoh: SMKN 4 Bandung"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Jenjang *</label>
                <select
                  value={schoolForm.level}
                  onChange={(e) =>
                    setSchoolForm({
                      ...schoolForm,
                      level: e.target.value as SchoolLevel,
                    })
                  }
                  className={inputCls}
                >
                  <option value="SMK">SMK</option>
                  <option value="SMA">SMA</option>
                  <option value="SMP">SMP</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Alamat Singkat *</label>
                <input
                  type="text"
                  required
                  value={schoolForm.address}
                  onChange={(e) =>
                    setSchoolForm({ ...schoolForm, address: e.target.value })
                  }
                  placeholder="Jl. Kliningan No. 6, Bandung"
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Latitude *</label>
                  <input
                    type="text"
                    required
                    value={schoolForm.latitude}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, latitude: e.target.value })
                    }
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Longitude *</label>
                  <input
                    type="text"
                    required
                    value={schoolForm.longitude}
                    onChange={(e) =>
                      setSchoolForm({ ...schoolForm, longitude: e.target.value })
                    }
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Dosen Pembimbing Lapangan (DPL)</label>
                <input
                  type="text"
                  value={schoolForm.dpl_name}
                  onChange={(e) =>
                    setSchoolForm({ ...schoolForm, dpl_name: e.target.value })
                  }
                  placeholder="Contoh: Dr. Eki Nugraha, M.Kom"
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-sm font-bold bg-upi-600 text-white hover:bg-upi-700"
              >
                {editSchoolId ? "Simpan Perubahan Sekolah" : "Tambah ke Peta PPL"}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {schools.length === 0 ? (
                <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-500">
                  Belum ada sekolah mitra PPL yang diinput. Tambahkan saat penempatan PPL
                  diumumkan!
                </div>
              ) : (
                schools.map((sc) => (
                  <div
                    key={sc.id}
                    className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono font-bold text-tech-600">
                          {sc.level} • ({sc.latitude}, {sc.longitude})
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-upi-50 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300">
                          {members.filter((m) => m.ppl_school_id === sc.id).length} Mahasiswa
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white">
                        {sc.name}
                      </h4>
                      <p className="text-xs text-slate-500">{sc.address}</p>
                      {sc.dpl_name && (
                        <p className="text-[11px] font-medium text-tech-600 dark:text-tech-400 mt-0.5">
                          DPL: {sc.dpl_name}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => {
                          setEditSchoolId(sc.id);
                          setSchoolForm({
                            name: sc.name,
                            level: sc.level,
                            address: sc.address,
                            dpl_name: sc.dpl_name || "",
                            latitude: String(sc.latitude),
                            longitude: String(sc.longitude),
                          });
                        }}
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        title="Hapus"
                        onClick={() => deleteRow("ppl_schools", sc.id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 5: TIMELINE PERJALANAN (DENGAN EDIT)
        ============================================================ */}
        {tab === "timeline" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveTimeline}
              className="lg:col-span-4 glass-card rounded-2xl p-5 space-y-3 self-start"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base">
                  {editTimelineId ? "Edit Agenda Timeline" : "Tambah Agenda Timeline"}
                </h3>
                {editTimelineId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditTimelineId(null);
                      setTimelineForm({
                        title: "",
                        phase: "Semester 1",
                        event_date: "",
                        description: "",
                        status: "upcoming",
                      });
                    }}
                    className="text-xs font-bold text-slate-500"
                  >
                    Batal
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                value={timelineForm.title}
                onChange={(e) =>
                  setTimelineForm({ ...timelineForm, title: e.target.value })
                }
                placeholder="Judul Tahapan"
                className={inputCls}
              />
              <input
                type="text"
                required
                value={timelineForm.phase}
                onChange={(e) =>
                  setTimelineForm({ ...timelineForm, phase: e.target.value })
                }
                placeholder="Fase (Semester 1 / Semester 2)"
                className={inputCls}
              />
              <input
                type="text"
                required
                value={timelineForm.event_date}
                onChange={(e) =>
                  setTimelineForm({ ...timelineForm, event_date: e.target.value })
                }
                placeholder="Waktu (Contoh: Mei 2027)"
                className={inputCls}
              />
              <select
                value={timelineForm.status}
                onChange={(e) =>
                  setTimelineForm({
                    ...timelineForm,
                    status: e.target.value as TimelineStatus,
                  })
                }
                className={inputCls}
              >
                <option value="upcoming">Akan Ditempuh</option>
                <option value="ongoing">Sedang Berlangsung</option>
                <option value="completed">Selesai</option>
              </select>
              <textarea
                rows={3}
                value={timelineForm.description}
                onChange={(e) =>
                  setTimelineForm({ ...timelineForm, description: e.target.value })
                }
                placeholder="Deskripsi singkat..."
                className={inputCls}
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
              >
                {editTimelineId ? "Simpan Perubahan Timeline" : "Tambah Agenda"}
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {timeline.map((ev) => (
                <div
                  key={ev.id}
                  className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-xs font-mono text-slate-500">
                      {ev.phase} • {ev.event_date}
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white">
                      {ev.title}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={ev.status}
                      onChange={(e) =>
                        handleTimelineStatus(ev.id, e.target.value as TimelineStatus)
                      }
                      className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    >
                      <option value="completed">Selesai</option>
                      <option value="ongoing">Sedang Berlangsung</option>
                      <option value="upcoming">Akan Ditempuh</option>
                    </select>
                    <button
                      type="button"
                      title="Edit"
                      onClick={() => {
                        setEditTimelineId(ev.id);
                        setTimelineForm({
                          title: ev.title,
                          phase: ev.phase,
                          event_date: ev.event_date,
                          description: ev.description,
                          status: ev.status,
                        });
                      }}
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Hapus"
                      onClick={() => deleteRow("timeline_events", ev.id)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 6: DOSEN UPI & GURU PAMONG (DENGAN EDIT)
        ============================================================ */}
        {tab === "mentors" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveMentor}
              className="lg:col-span-4 glass-card rounded-2xl p-5 space-y-3 self-start"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base">
                  {editMentorId
                    ? "Edit Dosen / Guru Pamong"
                    : "Tambah Dosen / Guru Pamong"}
                </h3>
                {editMentorId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditMentorId(null);
                      setMentorForm({
                        full_name: "",
                        role: "Dosen UPI",
                        institution: "Universitas Pendidikan Indonesia",
                        note: "",
                      });
                    }}
                    className="text-xs font-bold text-slate-500"
                  >
                    Batal
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                value={mentorForm.full_name}
                onChange={(e) =>
                  setMentorForm({ ...mentorForm, full_name: e.target.value })
                }
                placeholder="Nama Lengkap & Gelar"
                className={inputCls}
              />
              <select
                value={mentorForm.role}
                onChange={(e) =>
                  setMentorForm({ ...mentorForm, role: e.target.value as MentorRole })
                }
                className={inputCls}
              >
                <option value="Dosen UPI">Dosen UPI</option>
                <option value="Fasilitator">Fasilitator</option>
                <option value="Guru Pamong">Guru Pamong</option>
              </select>
              <input
                type="text"
                required
                value={mentorForm.institution}
                onChange={(e) =>
                  setMentorForm({ ...mentorForm, institution: e.target.value })
                }
                placeholder="Instansi / Sekolah Mitra"
                className={inputCls}
              />
              <textarea
                rows={3}
                value={mentorForm.note}
                onChange={(e) =>
                  setMentorForm({ ...mentorForm, note: e.target.value })
                }
                placeholder="Catatan apresiasi / mata kuliah yang diampu..."
                className={inputCls}
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
              >
                {editMentorId ? "Simpan Perubahan Mentor" : "Simpan Mentor"}
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {mentors.map((m) => (
                <div
                  key={m.id}
                  className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] font-mono font-bold text-upi-600">
                      {m.role} • {m.institution}
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white">
                      {m.full_name}
                    </h4>
                    <p className="text-xs text-slate-500">{m.note}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title="Edit"
                      onClick={() => {
                        setEditMentorId(m.id);
                        setMentorForm({
                          full_name: m.full_name,
                          role: m.role,
                          institution: m.institution,
                          note: m.note,
                        });
                      }}
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Hapus"
                      onClick={() => deleteRow("mentors", m.id)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 7: GALERI FOTO & LIPUTAN (MULTI-FOTO + AUTO-KOMPRES)
        ============================================================ */}
        {tab === "gallery" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveGallery}
              className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-3 self-start"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base">
                  {editingGalleryId
                    ? "Edit Momen & Liputan"
                    : "Tambah Momen / Liputan Galeri"}
                </h3>
                {editingGalleryId && (
                  <button
                    type="button"
                    onClick={resetGalleryForm}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                value={newGallery.title}
                onChange={(e) =>
                  setNewGallery({ ...newGallery, title: e.target.value })
                }
                placeholder="Judul Momen / Berita (Contoh: Orientasi Mahasiswa PPG)"
                className={inputCls}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={newGallery.category}
                  onChange={(e) =>
                    setNewGallery({
                      ...newGallery,
                      category: e.target.value as GalleryCategory,
                    })
                  }
                  className={inputCls}
                >
                  {[
                    "Orientasi",
                    "Perkuliahan",
                    "Kebersamaan",
                    "PPL",
                    "Proyek Kepemimpinan",
                  ].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={isSuperadmin ? newGallery.rombel : adminRombel || "A"}
                  disabled={!isSuperadmin}
                  onChange={(e) =>
                    setNewGallery({
                      ...newGallery,
                      rombel: e.target.value as GalleryRombel,
                    })
                  }
                  className={`${inputCls} disabled:opacity-70`}
                >
                  {isSuperadmin && <option value="Angkatan">Angkatan</option>}
                  <option value="A">Kelas A</option>
                  <option value="B">Kelas B</option>
                </select>
                <input
                  type="text"
                  value={newGallery.event_date}
                  onChange={(e) =>
                    setNewGallery({ ...newGallery, event_date: e.target.value })
                  }
                  placeholder="Tanggal (Mis: 7–8 Des 2026)"
                  className={inputCls}
                />
              </div>

              {existingGalleryUrls.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono text-slate-500">
                    Foto tersimpan ({existingGalleryUrls.length}) — klik × untuk hapus:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {existingGalleryUrls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative w-16 h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700"
                      >
                        <img
                          src={url}
                          alt={`Foto ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExistingGalleryUrls((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label="Hapus foto dari album"
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer text-xs">
                <Upload className="w-4 h-4 text-upi-500 shrink-0" />
                <span className="truncate">
                  {galleryFiles.length > 0
                    ? `${galleryFiles.length} foto dipilih (siap dikompres & upload)`
                    : "Pilih 1 atau banyak foto sekaligus..."}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*,.heic,.heif"
                  onChange={(e) =>
                    setGalleryFiles(Array.from(e.target.files || []))
                  }
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={newGallery.image_url}
                onChange={(e) =>
                  setNewGallery({ ...newGallery, image_url: e.target.value })
                }
                placeholder="Atau tempel URL gambar (pisahkan koma jika >1)..."
                className={inputCls}
              />

              <textarea
                rows={6}
                value={newGallery.caption}
                onChange={(e) =>
                  setNewGallery({ ...newGallery, caption: e.target.value })
                }
                placeholder="Narasi / berita kegiatan (mendukung multi-paragraf formal, tekan Enter 2x untuk paragraf baru)..."
                className={inputCls}
              />

              <button
                type="submit"
                disabled={uploadingGallery}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700 disabled:opacity-60"
              >
                {uploadingGallery
                  ? "Mengompres & Mengunggah..."
                  : editingGalleryId
                  ? "Simpan Perubahan Momen"
                  : "Publikasikan ke Galeri"}
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 self-start">
              {gallery.map((g) => {
                const imgs = getGalleryImages(g);
                const canManageGallery =
                  isSuperadmin ||
                  g.rombel === adminRombel ||
                  g.created_by === userId;
                return (
                  <div
                    key={g.id}
                    className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative">
                      <img
                        src={imgs[0] || g.image_url}
                        alt={g.title}
                        className="w-full h-36 object-cover bg-slate-900"
                      />
                      {g.rombel && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-upi-600/90 text-white">
                          {g.rombel === "Angkatan" ? "Angkatan" : `Kelas ${g.rombel}`}
                        </span>
                      )}
                      {imgs.length > 1 && (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-950/75 text-white">
                          <Layers className="w-3 h-3 text-amber-300" />
                          {imgs.length} Foto
                        </span>
                      )}
                    </div>
                    <div className="p-4 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono font-bold text-upi-600">
                          {g.category} {g.event_date ? `• ${g.event_date}` : ""}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {g.title}
                        </h4>
                        {g.caption && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                            {g.caption}
                          </p>
                        )}
                      </div>
                      {canManageGallery && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditGallery(g)}
                            aria-label="Edit momen"
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRow("gallery_items", g.id)}
                            aria-label="Hapus momen"
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 8: KELOLA ANGGOTA, KARYA & KESAN PESAN
        ============================================================ */}
        {tab === "members" && (() => {
          const filteredMembers = scopedMembers.filter((m) => {
            const matchName =
              !memberSearch.trim() ||
              m.full_name.toLowerCase().includes(memberSearch.trim().toLowerCase());
            const matchRombel =
              memberRombelFilter === "ALL" || m.rombel === memberRombelFilter;
            const matchSchool =
              memberSchoolFilter === "ALL"
                ? true
                : memberSchoolFilter === "NONE"
                ? !m.ppl_school_id
                : m.ppl_school_id === memberSchoolFilter;
            return matchName && matchRombel && matchSchool;
          });

          return (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-upi-600" /> Daftar Anggota ({filteredMembers.length}/{scopedMembers.length})
                </h3>
                <button
                  type="button"
                  onClick={() => handleExportMembersCsv(filteredMembers)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 self-start"
                >
                  <Download className="w-3.5 h-3.5 text-upi-600" />
                  <span>Ekspor CSV</span>
                </button>
              </div>

              {/* Search & Filter Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Cari nama mahasiswa..."
                    className={`${inputCls} pl-8`}
                  />
                </div>
                {isSuperadmin && (
                  <select
                    value={memberRombelFilter}
                    onChange={(e) =>
                      setMemberRombelFilter(e.target.value as "ALL" | Rombel)
                    }
                    className={inputCls}
                  >
                    <option value="ALL">Semua Kelas</option>
                    <option value="A">Kelas A</option>
                    <option value="B">Kelas B</option>
                  </select>
                )}
                <select
                  value={memberSchoolFilter}
                  onChange={(e) => setMemberSchoolFilter(e.target.value)}
                  className={inputCls}
                >
                  <option value="ALL">Semua Sekolah PPL</option>
                  <option value="NONE">Belum Ditetapkan</option>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                {filteredMembers.map((m) => {
                  const isEditing = editingMemberId === m.id;
                  return (
                  <div
                    key={m.id}
                    className="glass-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    {isEditing ? (
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={memberEditForm.full_name}
                          onChange={(e) =>
                            setMemberEditForm({ ...memberEditForm, full_name: e.target.value })
                          }
                          className={`sm:col-span-2 ${inputCls}`}
                        />
                        {isSuperadmin && (
                          <select
                            value={memberEditForm.rombel}
                            onChange={(e) =>
                              setMemberEditForm({
                                ...memberEditForm,
                                rombel: e.target.value as Rombel,
                              })
                            }
                            className={inputCls}
                          >
                            <option value="A">Kelas A</option>
                            <option value="B">Kelas B</option>
                          </select>
                        )}
                        <select
                          value={memberEditForm.status}
                          onChange={(e) =>
                            setMemberEditForm({
                              ...memberEditForm,
                              status: e.target.value as ModerationStatus,
                            })
                          }
                          className={inputCls}
                        >
                          <option value="approved">APPROVED</option>
                          <option value="pending">PENDING</option>
                          <option value="rejected">REJECTED</option>
                        </select>
                      </div>
                    ) : (
                      <div>
                        <span className="text-[11px] font-mono font-bold text-upi-600">
                          Kelas {m.rombel} • {m.status.toUpperCase()}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                          {m.full_name}
                        </h4>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSaveMemberEdit(m.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMemberId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700"
                          >
                            Batal
                          </button>
                        </>
                      ) : (
                        <>
                          {isSuperadmin ? (
                            <select
                              value={m.ppl_school_id || ""}
                              onChange={(e) => handleAssignSchool(m.id, e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                            >
                              <option value="">PPL: Belum ditetapkan</option>
                              {schools.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {schools.find((s) => s.id === m.ppl_school_id)?.name || "PPL: Belum ditetapkan"}
                            </span>
                          )}
                          <button
                            type="button"
                            title="Edit Anggota"
                            onClick={() => {
                              setEditingMemberId(m.id);
                              setMemberEditForm({
                                full_name: m.full_name,
                                rombel: m.rombel,
                                status: m.status,
                              });
                            }}
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {isSuperadmin && (
                            <button
                              type="button"
                              onClick={() => deleteRow("members", m.id)}
                              className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-extrabold text-base mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-tech-600" /> Daftar Karya ({scopedWorks.length})
              </h3>
              {scopedWorks.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada karya yang masuk.</p>
              ) : (
                <div className="space-y-2">
                  {scopedWorks.map((w) => (
                    <div
                      key={w.id}
                      className="glass-card rounded-xl p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[11px] font-mono font-bold text-tech-600">
                          {w.category} • {w.status.toUpperCase()}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                          {w.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleFeaturedWork(w)}
                          title="Tandai sebagai Sorotan"
                          className={`p-2 rounded-lg transition-colors ${
                            w.is_featured
                              ? "bg-amber-100 text-amber-600 dark:bg-amber-950/70"
                              : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        {isSuperadmin && (
                          <button
                            type="button"
                            onClick={() => deleteRow("works", w.id)}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {isSuperadmin && (
              <div>
                <h3 className="font-extrabold text-base mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-600" /> Kesan &amp; Pesan (
                  {guestbook.length})
                </h3>
                <div className="space-y-2">
                  {guestbook.map((g) => (
                    <div
                      key={g.id}
                      className="glass-card rounded-xl p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[11px] font-mono font-bold text-emerald-600">
                          {g.role} • {g.status.toUpperCase()}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                          {g.sender_name}
                        </h4>
                        <p className="text-xs text-slate-500">{g.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteRow("guestbook", g.id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          );
        })()}

        {/* ============================================================
            TAB 9: TRACKER LOG AKTIVITAS ADMIN (KHUSUS SUPERADMIN)
        ============================================================ */}
        {tab === "activity" && isSuperadmin && (
          <div className="space-y-6">
            {/* Daftar Admin Terdaftar */}
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-upi-600" />
                  <span>Akun Admin Terdaftar ({initialAdmins.length})</span>
                </h3>
                <span className="text-[11px] font-mono text-slate-500">
                  Tambah akun baru di Supabase Auth → tabel <code>admin_users</code>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {initialAdmins.map((adm) => (
                  <div
                    key={adm.user_id}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 p-3.5 text-xs"
                  >
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        adm.role === "superadmin"
                          ? "bg-upi-100 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300"
                          : "bg-tech-100 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300"
                      }`}
                    >
                      {adm.role === "superadmin"
                        ? "SUPERADMIN"
                        : `ADMIN KELAS ${adm.rombel || "?"}`}
                    </span>
                    <p className="mt-1.5 font-bold text-slate-900 dark:text-white truncate">
                      {adm.display_name || adm.user_id.slice(0, 12) + "..."}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                      {adm.user_id}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Riwayat Aktivitas */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-tech-600" />
                  <span>Tracker Aktivitas Admin ({activityLogs.length})</span>
                </h3>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: "all", label: "Semua" },
                      { id: "class_admin", label: "Admin Kelas" },
                      { id: "superadmin", label: "Superadmin" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setLogFilter(f.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                        logFilter === f.id
                          ? "bg-upi-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {activityLogs.filter((l) => logFilter === "all" || l.actor_role === logFilter).length === 0 ? (
                <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-500">
                  Belum ada aktivitas tercatat. Setiap aksi tambah, edit, hapus, atau moderasi oleh Admin Kelas &amp; Superadmin akan muncul otomatis di sini.
                </div>
              ) : (
                <div className="space-y-2">
                  {activityLogs
                    .filter((l) => logFilter === "all" || l.actor_role === logFilter)
                    .map((log) => (
                      <div
                        key={log.id}
                        className="glass-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                log.actor_role === "superadmin"
                                  ? "bg-upi-100 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300"
                                  : "bg-tech-100 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300"
                              }`}
                            >
                              {log.actor_role === "superadmin"
                                ? "SUPERADMIN"
                                : `ADMIN KELAS ${log.actor_rombel || "?"}`}
                            </span>
                            <span className="font-mono font-bold uppercase text-slate-500">
                              {log.action} • {log.target_table}
                            </span>
                          </div>
                          <p className="font-bold text-sm text-slate-900 dark:text-white">
                            {log.target_label}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400">
                            Oleh <span className="font-mono">{log.actor_email}</span>
                            {log.details ? ` — ${log.details}` : ""}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-slate-400">
                          {new Date(log.created_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          onClick={() => !deleting && setPendingDelete(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
          >
            <div className="w-11 h-11 rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3
              id="confirm-delete-title"
              className="text-lg font-extrabold text-slate-900 dark:text-white"
            >
              Konfirmasi Hapus Data
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Apakah kamu yakin ingin menghapus{" "}
              <strong className="text-slate-900 dark:text-white">
                {pendingDelete.label}
              </strong>
              ? Tindakan ini bersifat permanen dan tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteRow}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? "Menghapus..." : "Ya, Hapus Permanen"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
