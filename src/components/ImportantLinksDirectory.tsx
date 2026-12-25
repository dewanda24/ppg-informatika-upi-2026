"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  GraduationCap,
  Laptop,
  Library,
  ShieldAlert,
  ExternalLink,
  ChevronDown,
  Link2,
  Phone,
  AtSign,
  MapPin,
} from "lucide-react";
import { isSafeHref } from "@/lib/announcements";
import type { AcademicAnnouncement } from "@/types/database";

type GroupStyle = { icon: React.ElementType; iconClass: string; alert?: boolean };

/** Ikon & warna dipilih otomatis dari nama kelompok (diatur admin di database). */
function styleForGroup(name: string): GroupStyle {
  const n = name.toLowerCase();
  if (/(pengaduan|satgas|sppik|darurat)/.test(n))
    return {
      icon: ShieldAlert,
      iconClass: "bg-white text-rose-600 dark:bg-slate-900 dark:text-rose-400",
      alert: true,
    };
  if (/(perpus|library)/.test(n))
    return {
      icon: Library,
      iconClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300",
    };
  if (/(lms|ppl|kuliah)/.test(n))
    return { icon: Laptop, iconClass: "bg-tech-50 text-tech-600 dark:bg-tech-950/70 dark:text-tech-300" };
  if (/(akademik|portal|administrasi)/.test(n))
    return { icon: GraduationCap, iconClass: "bg-upi-50 text-upi-600 dark:bg-upi-950/70 dark:text-upi-300" };
  return { icon: Link2, iconClass: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" };
}

function itemIcon(item: AcademicAnnouncement) {
  const url = item.url || "";
  if (/wa\.me|^tel:/i.test(url) || /hotline|telepon|whatsapp/i.test(item.title)) return Phone;
  if (/instagram\.com/i.test(url)) return AtSign;
  if (!url) return MapPin;
  return null;
}

const bySort = (a: AcademicAnnouncement, b: AcademicAnnouncement) =>
  (a.sort_order ?? 0) - (b.sort_order ?? 0);

/** Kolom "Tautan Penting": tautan tanpa kelompok tampil biasa, sisanya dikelompokkan (accordion). */
export function GroupedQuickLinks({ links }: { links: AcademicAnnouncement[] }) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const { ungrouped, groups } = useMemo(() => {
    const ungrouped = links.filter((l) => !l.link_group?.trim()).sort(bySort);
    const map = new Map<string, AcademicAnnouncement[]>();
    for (const l of links) {
      const g = l.link_group?.trim();
      if (!g) continue;
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(l);
    }
    const groups = Array.from(map.entries())
      .map(([name, items]) => ({ name, items: items.sort(bySort) }))
      .sort((a, b) => (a.items[0].sort_order ?? 0) - (b.items[0].sort_order ?? 0));
    return { ungrouped, groups };
  }, [links]);

  if (links.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-5 text-center text-xs text-slate-500 dark:text-slate-400">
        Tautan penting akan segera ditambahkan.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {ungrouped.map((linkItem) => (
        <div
          key={linkItem.id}
          className="glass-card rounded-2xl p-4 flex items-start justify-between gap-3"
        >
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">{linkItem.title}</h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{linkItem.content}</p>
          </div>
          {isSafeHref(linkItem.url) && (
            <a
              href={linkItem.url!}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-tech-50 text-tech-600 hover:bg-tech-100 dark:bg-tech-950/70 dark:text-tech-300 transition-colors"
              title="Buka tautan"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      ))}

      {groups.map(({ name, items }) => {
        const { icon: Icon, iconClass, alert } = styleForGroup(name);
        const open = openGroup === name;
        return (
          <div
            key={name}
            className={
              alert
                ? "rounded-2xl overflow-hidden border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/20"
                : "glass-card rounded-2xl overflow-hidden"
            }
          >
            <button
              type="button"
              onClick={() => setOpenGroup(open ? null : name)}
              aria-expanded={open}
              className="w-full p-4 flex items-center gap-3 text-left"
            >
              <span className={`shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-xl ${iconClass}`}>
                <Icon className="w-4 h-4" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-sm text-slate-900 dark:text-white">{name}</span>
                <span className="block text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {items.length} {alert ? "kontak" : "tautan"}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence initial={false}>
              {open && (
                <motion.ul
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`overflow-hidden border-t divide-y ${
                    alert
                      ? "border-rose-200/70 divide-rose-200/70 dark:border-rose-900/50 dark:divide-rose-900/50"
                      : "border-slate-200/70 divide-slate-200/70 dark:border-slate-800/70 dark:divide-slate-800/70"
                  }`}
                >
                  {items.map((item) => {
                    const ItemIcon = itemIcon(item);
                    const body = (
                      <>
                        <span className="flex items-center gap-2.5 min-w-0">
                          {ItemIcon && (
                            <ItemIcon
                              className={`w-4 h-4 shrink-0 ${alert ? "text-rose-600 dark:text-rose-400" : "text-slate-400"}`}
                            />
                          )}
                          <span className="min-w-0">
                            <span className="block font-semibold text-sm text-slate-900 dark:text-white group-hover:text-upi-600 dark:group-hover:text-upi-400 transition-colors">
                              {item.title}
                            </span>
                            {item.content && (
                              <span className="block text-xs text-slate-500 dark:text-slate-400">
                                {item.content}
                              </span>
                            )}
                          </span>
                        </span>
                        {isSafeHref(item.url) && (
                          <ExternalLink className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-upi-600 dark:group-hover:text-upi-400" />
                        )}
                      </>
                    );
                    return (
                      <li key={item.id}>
                        {isSafeHref(item.url) ? (
                          <a
                            href={item.url!}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-white/60 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            {body}
                          </a>
                        ) : (
                          <div className="flex items-center justify-between gap-3 px-4 py-2.5">{body}</div>
                        )}
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
