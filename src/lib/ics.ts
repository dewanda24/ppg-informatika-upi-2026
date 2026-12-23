import type { AcademicSchedule, DayOfWeek, Rombel } from "@/types/database";

const DAY_TO_JS_INDEX: Record<DayOfWeek, number> = {
  Senin: 1,
  Selasa: 2,
  Rabu: 3,
  Kamis: 4,
  Jumat: 5,
  Sabtu: 6,
};

function escapeIcsText(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatIcsDateTime(date: Date, hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr) || 8;
  const m = Number(mStr) || 0;
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(
    date.getDate()
  )}T${pad2(h)}${pad2(m)}00`;
}

function formatIcsDate(isoDate: string): string {
  return isoDate.replace(/-/g, "");
}

function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function getNextWeekdayOnOrAfter(startDate: Date, targetDow: number): Date {
  const d = new Date(startDate);
  d.setHours(0, 0, 0, 0);
  const diff = (targetDow - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + diff);
  return d;
}

export interface CalendarMilestone {
  date: string;
  dateLabel: string;
  label: string;
}

export function buildSemesterScheduleIcs({
  schedules,
  rombel,
  milestones,
  semesterStartIso = "2026-12-14",
  semesterEndIso = "2027-04-16",
}: {
  schedules: AcademicSchedule[];
  rombel: Rombel;
  milestones: CalendarMilestone[];
  semesterStartIso?: string;
  semesterEndIso?: string;
}): string {
  const nowStamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const semesterStart = new Date(`${semesterStartIso}T00:00:00`);
  const untilDate = `${formatIcsDate(semesterEndIso)}T235959Z`;

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SYNTAX 26 UPI//Jadwal Akademik//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(`SYNTAX '26 — Kelas ${rombel} (Semester 1)`)}`,
    "X-WR-TIMEZONE:Asia/Jakarta",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Jakarta",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0700",
    "TZOFFSETTO:+0700",
    "TZNAME:WIB",
    "END:STANDARD",
    "END:VTIMEZONE",
  ];

  // Weekly recurring course schedules for selected rombel
  for (const s of schedules) {
    const targetDow = DAY_TO_JS_INDEX[s.day_of_week];
    if (!targetDow) continue;
    const firstDate = getNextWeekdayOnOrAfter(semesterStart, targetDow);
    const dtStart = formatIcsDateTime(firstDate, s.start_time);
    const dtEnd = formatIcsDateTime(firstDate, s.end_time);

    const descParts = [
      `Kelas ${rombel} — PPG Calon Guru Informatika dan PPLG UPI`,
    ];
    if (s.lecturer) descParts.push(`Dosen: ${s.lecturer}`);
    if (s.room) descParts.push(`Ruang: ${s.room}`);

    lines.push(
      "BEGIN:VEVENT",
      `UID:syntax26-sch-${s.id}@upi`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;TZID=Asia/Jakarta:${dtStart}`,
      `DTEND;TZID=Asia/Jakarta:${dtEnd}`,
      `RRULE:FREQ=WEEKLY;UNTIL=${untilDate}`,
      `SUMMARY:${escapeIcsText(s.course_name)}`,
      ...(s.room ? [`LOCATION:${escapeIcsText(s.room)}`] : []),
      `DESCRIPTION:${escapeIcsText(descParts.join("\n"))}`,
      "END:VEVENT"
    );
  }

  // Key semester milestones as all-day events
  for (const m of milestones) {
    const dtStart = formatIcsDate(m.date);
    const dtEnd = formatIcsDate(addDaysIso(m.date, 1));
    lines.push(
      "BEGIN:VEVENT",
      `UID:syntax26-ms-${m.date}@upi`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${escapeIcsText(m.label)}`,
      `DESCRIPTION:${escapeIcsText(`Agenda Semester 1 SYNTAX '26 (${m.dateLabel})`)}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadIcsFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
