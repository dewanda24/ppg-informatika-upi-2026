import type {
  AcademicAnnouncement,
  AnnouncementDisplayMode,
  AnnouncementMediaType,
  AnnouncementPopupStyle,
  AnnouncementTargetRombel,
  Rombel,
} from "@/types/database";

export type AnnouncementScheduleState = "active" | "scheduled" | "expired";

export function getAnnouncementDisplayMode(
  a: AcademicAnnouncement
): AnnouncementDisplayMode {
  if (a.display_mode === "popup" || a.display_mode === "banner") {
    return a.display_mode;
  }
  return "normal";
}

export function getAnnouncementTargetRombel(
  a: AcademicAnnouncement
): AnnouncementTargetRombel {
  if (a.target_rombel === "A" || a.target_rombel === "B") {
    return a.target_rombel;
  }
  return "ALL";
}

export function getAnnouncementPopupStyle(
  a: AcademicAnnouncement
): AnnouncementPopupStyle {
  return a.popup_style === "terminal" ? "terminal" : "event";
}

export function getAnnouncementMediaType(
  a: AcademicAnnouncement
): AnnouncementMediaType {
  if (a.media_type === "image" || a.media_type === "video") {
    return a.media_type;
  }
  return "none";
}

export function getAnnouncementVersion(a: AcademicAnnouncement): number {
  const v = Number(a.popup_version);
  return Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1;
}

export function getAnnouncementDismissKey(a: AcademicAnnouncement): string {
  return `${a.id}:v${getAnnouncementVersion(a)}`;
}

export function getAnnouncementScheduleState(
  a: AcademicAnnouncement,
  nowMs: number
): AnnouncementScheduleState {
  if (a.starts_at) {
    const startMs = Date.parse(a.starts_at);
    if (!Number.isNaN(startMs) && nowMs < startMs) return "scheduled";
  }
  if (a.ends_at) {
    const endMs = Date.parse(a.ends_at);
    if (!Number.isNaN(endMs) && nowMs > endMs) return "expired";
  }
  return "active";
}

export function isAnnouncementLiveHighlight(
  a: AcademicAnnouncement,
  nowMs: number
): boolean {
  if (a.category !== "Pengumuman" || a.is_internal) return false;
  const mode = getAnnouncementDisplayMode(a);
  if (mode === "normal") return false;
  return getAnnouncementScheduleState(a, nowMs) === "active";
}

export function matchesPreferredRombel(
  a: AcademicAnnouncement,
  preferred: Rombel
): boolean {
  const target = getAnnouncementTargetRombel(a);
  return target === "ALL" || target === preferred;
}

export function isSafeHref(raw?: string | null): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  return /^https?:\/\//i.test(trimmed);
}

export function isExternalHref(raw: string): boolean {
  return /^https?:\/\//i.test(raw.trim());
}

export type ParsedVideo =
  | { kind: "youtube"; videoId: string; embedUrl: string; thumbUrl: string }
  | { kind: "direct"; src: string };

export function parseVideoUrl(raw?: string | null): ParsedVideo | null {
  if (!raw) return null;
  const url = raw.trim();
  if (!url) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }

    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    let ytId: string | null = null;
    if (host === "youtu.be") {
      ytId = parsed.pathname.split("/").filter(Boolean)[0] || null;
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") {
        ytId = parsed.searchParams.get("v");
      } else if (parsed.pathname.startsWith("/shorts/")) {
        ytId = parsed.pathname.split("/")[2] || null;
      } else if (parsed.pathname.startsWith("/embed/")) {
        ytId = parsed.pathname.split("/")[2] || null;
      }
    }

    if (ytId && /^[A-Za-z0-9_-]{6,15}$/.test(ytId)) {
      return {
        kind: "youtube",
        videoId: ytId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`,
        thumbUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      };
    }

    return { kind: "direct", src: url };
  } catch {
    return null;
  }
}

export function formatIndonesianDateTime(iso?: string | null): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ms));
}

export function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function formatCountdownLabel(endsAtIso: string, nowMs: number): string | null {
  const endMs = Date.parse(endsAtIso);
  if (Number.isNaN(endMs) || endMs <= nowMs) return null;
  const diffMin = Math.floor((endMs - nowMs) / 60000);
  const days = Math.floor(diffMin / (60 * 24));
  const hours = Math.floor((diffMin % (60 * 24)) / 60);
  const mins = diffMin % 60;
  if (days >= 1) return `${days}h ${hours}j lagi`;
  if (hours >= 1) return `${hours}j ${mins}m lagi`;
  return `${Math.max(1, mins)}m lagi`;
}
