export type Rombel = "A" | "B";
export type ModerationStatus = "pending" | "approved" | "rejected";
export type TimelineStatus = "completed" | "ongoing" | "upcoming";
export type SchoolLevel = "SMP" | "SMA" | "SMK";
export type WorkCategory =
  | "Proyek Kepemimpinan"
  | "Modul Ajar"
  | "Media Pembelajaran"
  | "Aplikasi & Web";
export type GalleryCategory =
  | "Orientasi"
  | "Perkuliahan"
  | "Kebersamaan"
  | "PPL"
  | "Proyek Kepemimpinan";
export type MentorRole = "Dosen UPI" | "Fasilitator" | "Guru Pamong";
export type GuestbookRole = "Dosen UPI" | "Guru Pamong" | "Mahasiswa PPG" | "Tamu";
export type DayOfWeek = "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat" | "Sabtu";
export type AdminRole = "superadmin" | "class_admin";
export type GalleryRombel = "Angkatan" | "A" | "B";

export interface AdminUserProfile {
  user_id: string;
  role: AdminRole;
  rombel: Rombel | null;
  display_name: string;
  created_at?: string;
}

export interface AdminActivityLog {
  id: string;
  actor_id: string | null;
  actor_email: string;
  actor_role: string;
  actor_rombel: string | null;
  action: string;
  target_table: string;
  target_label: string;
  details: string;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  site_name: string;
  cohort_label: string;
  university: string;
  tagline: string;
  hero_image_url: string | null;
  current_phase: string;
  /** @deprecated Tidak lagi dirender di beranda; dipertahankan agar kompatibel dengan kolom DB lama. */
  countdown_label: string;
  /** @deprecated Tidak lagi dirender di beranda; dipertahankan agar kompatibel dengan kolom DB lama. */
  countdown_target_date: string | null;
  submission_code: string;
  /** Kode akses terpisah khusus Google Drive & arsip internal (/academic). Kosong = fallback ke submission_code. */
  internal_drive_code?: string;
  instagram_url: string | null;
  email: string | null;
  footer_note?: string | null;
  footer_copyright?: string | null;
  footer_credit?: string | null;
  updated_at?: string;
}

export interface PplSchool {
  id: string;
  name: string;
  level: SchoolLevel;
  address: string;
  latitude: number;
  longitude: number;
  photo_url: string | null;
  dpl_name?: string | null;
  created_at?: string;
}

export interface Member {
  id: string;
  full_name: string;
  nickname: string;
  rombel: Rombel;
  photo_url: string | null;
  ppl_school_id: string | null;
  ppl_school?: PplSchool | null;
  specialties: string[];
  open_to_collaborate: boolean;
  quote: string;
  bio: string;
  cv_url: string | null;
  portfolio_url: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  instagram_url: string | null;
  target_member_id?: string | null;
  status: ModerationStatus;
  created_at?: string;
}

export interface Mentor {
  id: string;
  full_name: string;
  role: MentorRole;
  institution: string;
  photo_url: string | null;
  note: string;
  sort_order: number;
  created_at?: string;
}

export interface WorkItem {
  id: string;
  title: string;
  category: WorkCategory;
  author_name: string;
  rombel: "A" | "B" | "Kolaborasi";
  description: string;
  thumbnail_url: string | null;
  external_url: string;
  tags: string[];
  is_featured: boolean;
  status: ModerationStatus;
  created_at?: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  phase: string;
  event_date: string;
  description: string;
  image_url: string | null;
  status: TimelineStatus;
  sort_order: number;
  created_at?: string;
}

export interface AcademicSchedule {
  id: string;
  rombel: Rombel;
  semester: 1 | 2;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  course_name: string;
  lecturer: string;
  room: string;
  sort_order: number;
  created_at?: string;
}

export type AnnouncementDisplayMode = "normal" | "banner" | "popup";
export type AnnouncementTargetRombel = "ALL" | "A" | "B";
export type AnnouncementPopupStyle = "event" | "terminal";
export type AnnouncementMediaType = "none" | "image" | "video";

export interface AcademicAnnouncement {
  id: string;
  title: string;
  content: string;
  category: "Pengumuman" | "Tautan Penting";
  url: string | null;
  is_internal: boolean;
  is_pinned: boolean;
  published_at: string;
  /** Nama kelompok untuk Tautan Penting (mis. "Layanan Perpustakaan UPI"). Kosong = tanpa kelompok. */
  link_group?: string | null;
  /** Urutan tampil (kecil = lebih atas). Urutan kelompok mengikuti nilai terkecil di dalamnya. */
  sort_order?: number;
  created_by?: string | null;
  /** Mode tampilan: normal (hanya kartu), banner (pita atas), popup (modal event besar). */
  display_mode?: AnnouncementDisplayMode;
  /** Sasaran rombel agar info pergeseran jam kelas tidak membingungkan kelas lain. */
  target_rombel?: AnnouncementTargetRombel;
  /** Label badge singkat (mis. "LIBUR", "PERGESERAN JAM", "UTS", "PPL 1"). */
  badge_label?: string | null;
  /** Gaya visual modal pop-up: "event" (Event Pass) atau "terminal" (Status Mode). */
  popup_style?: AnnouncementPopupStyle;
  /** Jenis media opsional di dalam pop-up. */
  media_type?: AnnouncementMediaType;
  /** URL gambar poster WebP atau URL video pendek (MP4/WebM/YouTube). */
  media_url?: string | null;
  /** Jadwal mulai & berakhir tayang otomatis (ISO timestamptz). */
  starts_at?: string | null;
  ends_at?: string | null;
  /** Naikkan angka untuk memunculkan ulang pop-up ke semua pengunjung. */
  popup_version?: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  image_url: string;
  /** Daftar seluruh foto dalam 1 album momen (opsional untuk kompatibilitas data lama). */
  image_urls?: string[] | null;
  caption: string;
  event_date: string;
  rombel?: GalleryRombel;
  created_by?: string | null;
  created_at?: string;
}

export interface GuestbookEntry {
  id: string;
  sender_name: string;
  role: GuestbookRole;
  rombel: string;
  message: string;
  status: ModerationStatus;
  created_at?: string;
}

export type FaqCategory =
  | "PPG Umum"
  | "Perkuliahan"
  | "Administrasi UPI"
  | "LMS & Tugas"
  | "PPL 1 & 2";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
  helpful_url?: string | null;
  is_pinned: boolean;
  sort_order: number;
  created_by?: string | null;
  created_at?: string;
}
