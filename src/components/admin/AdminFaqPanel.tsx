"use client";

import React, { useState } from "react";
import { HelpCircle, Pencil, Pin, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ADMIN_INPUT_CLS } from "./shared";
import type { FaqCategory, FaqItem } from "@/types/database";

const FAQ_CATEGORIES: FaqCategory[] = [
  "PPG Umum",
  "Perkuliahan",
  "Administrasi UPI",
  "LMS & Tugas",
  "PPL 1 & 2",
];

interface AdminFaqPanelProps {
  isDemoMode: boolean;
  isSuperadmin: boolean;
  userId: string;
  faqItems: FaqItem[];
  setFaqItems: React.Dispatch<React.SetStateAction<FaqItem[]>>;
  logActivity: (
    action: string,
    targetTable: string,
    targetLabel: string,
    details?: string
  ) => Promise<void>;
  notify: (msg: string) => void;
  onRequestDelete: (id: string) => void;
}

export function AdminFaqPanel({
  isDemoMode,
  isSuperadmin,
  userId,
  faqItems,
  setFaqItems,
  logActivity,
  notify,
  onRequestDelete,
}: AdminFaqPanelProps) {
  const [filterCat, setFilterCat] = useState<"Semua" | FaqCategory>("Semua");
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    question: "",
    answer: "",
    category: "PPG Umum" as FaqCategory,
    helpful_url: "",
    is_pinned: false,
    sort_order: 0,
  });

  const resetForm = () => {
    setEditId(null);
    setForm({
      question: "",
      answer: "",
      category: "PPG Umum",
      helpful_url: "",
      is_pinned: false,
      sort_order: 0,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      question: form.question.trim(),
      answer: form.answer.trim(),
      category: form.category,
      helpful_url: form.helpful_url.trim() || null,
      is_pinned: form.is_pinned,
      sort_order: Number(form.sort_order) || 0,
    };

    if (!payload.question || !payload.answer) {
      return notify("Error: Pertanyaan dan jawaban wajib diisi.");
    }

    if (editId) {
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error } = await supabase
          .from("faq_items")
          .update(payload)
          .eq("id", editId);
        if (error) return notify(`Error: ${error.message}`);
      }
      setFaqItems((prev) =>
        prev.map((item) => (item.id === editId ? { ...item, ...payload } : item))
      );
      void logActivity("update", "faq_items", payload.question, payload.category);
      notify("FAQ berhasil diperbarui!");
    } else {
      if (isDemoMode) {
        setFaqItems((prev) => [
          {
            ...payload,
            id: `faq-${Date.now()}`,
            created_by: userId,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      } else {
        const supabase = createClient()!;
        const { data, error } = await supabase
          .from("faq_items")
          .insert({ ...payload, created_by: userId })
          .select()
          .single();
        if (error) return notify(`Error: ${error.message}`);
        setFaqItems((prev) => [data as FaqItem, ...prev]);
      }
      void logActivity("create", "faq_items", payload.question, payload.category);
      notify("FAQ baru ditambahkan!");
    }
    resetForm();
  };

  const visibleItems = faqItems
    .filter((f) => filterCat === "Semua" || f.category === filterCat)
    .sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <form
        onSubmit={handleSave}
        className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-3 self-start"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            {editId ? (
              <Pencil className="w-4 h-4 text-amber-600" />
            ) : (
              <Plus className="w-4 h-4 text-upi-600" />
            )}
            <span>{editId ? "Edit FAQ" : "Tambah Pertanyaan FAQ"}</span>
          </h3>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-slate-500 hover:text-slate-900"
            >
              Batal
            </button>
          )}
        </div>

        <div className="grid grid-cols-[1fr_6rem] gap-2">
          <select
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value as FaqCategory })
            }
            className={ADMIN_INPUT_CLS}
          >
            {FAQ_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={form.sort_order}
            onChange={(e) =>
              setForm({ ...form, sort_order: Number(e.target.value) })
            }
            placeholder="Urut"
            title="Urutan tampil (kecil = lebih atas)"
            className={ADMIN_INPUT_CLS}
          />
        </div>

        <input
          type="text"
          required
          value={form.question}
          onChange={(e) => setForm({ ...form, question: e.target.value })}
          placeholder="Pertanyaan yang sering ditanyakan..."
          className={ADMIN_INPUT_CLS}
        />

        <textarea
          rows={5}
          required
          value={form.answer}
          onChange={(e) => setForm({ ...form, answer: e.target.value })}
          placeholder="Jawaban jelas & langkah praktis (bisa multi-baris)..."
          className={ADMIN_INPUT_CLS}
        />

        <input
          type="text"
          value={form.helpful_url}
          onChange={(e) => setForm({ ...form, helpful_url: e.target.value })}
          placeholder="Tautan terkait opsional (/ppl-map atau https://...)"
          className={ADMIN_INPUT_CLS}
        />

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_pinned}
            onChange={(e) => setForm({ ...form, is_pinned: e.target.checked })}
            className="w-4 h-4 rounded accent-upi-600"
          />
          <span>Sematkan sebagai &ldquo;Sering Ditanyakan&rdquo;</span>
        </label>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
        >
          {editId ? "Simpan Perubahan FAQ" : "Publikasikan ke /faq"}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {(["Semua", ...FAQ_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilterCat(c)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                filterCat === c
                  ? "bg-upi-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {visibleItems.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-xs text-slate-500">
            <HelpCircle className="w-7 h-7 mx-auto mb-2 text-slate-400" />
            Belum ada FAQ di kategori ini.
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleItems.map((item) => {
              const canManage = isSuperadmin || item.created_by === userId;
              return (
                <div
                  key={item.id}
                  className="glass-card rounded-xl p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-mono font-bold text-tech-600 dark:text-tech-400">
                        {item.category} • #{item.sort_order ?? 0}
                      </span>
                      {item.is_pinned && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          <Pin className="w-2.5 h-2.5" />
                          PIN
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                      {item.question}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 whitespace-pre-line">
                      {item.answer}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {canManage ? (
                      <>
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => {
                            setEditId(item.id);
                            setForm({
                              question: item.question,
                              answer: item.answer,
                              category: item.category,
                              helpful_url: item.helpful_url || "",
                              is_pinned: item.is_pinned,
                              sort_order: item.sort_order ?? 0,
                            });
                          }}
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Hapus"
                          onClick={() => onRequestDelete(item.id)}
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
