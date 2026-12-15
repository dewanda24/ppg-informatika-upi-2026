"use client";

import React, { useMemo, useState } from "react";
import { Shuffle, Sparkles, Copy, Check, RotateCcw } from "lucide-react";
import type { Member, PplSchool } from "@/types/database";

type PoolMode = "A" | "B" | "ppl";

export function ClassSpinnerTool({
  members,
  schools,
}: {
  members: Member[];
  schools: PplSchool[];
}) {
  const [pool, setPool] = useState<PoolMode>("A");
  const [spinning, setSpinning] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [shuffledOrder, setShuffledOrder] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const items = useMemo(() => {
    if (pool === "ppl") {
      return schools.map((s) => s.name);
    }
    return members
      .filter((m) => m.rombel === pool)
      .map((m) => m.full_name);
  }, [pool, members, schools]);

  const handleSpinOne = () => {
    if (items.length === 0 || spinning) return;
    setSpinning(true);
    setShuffledOrder([]);

    let ticks = 0;
    const maxTicks = 16;
    const interval = setInterval(() => {
      const randomItem = items[Math.floor(Math.random() * items.length)];
      setPicked(randomItem);
      ticks += 1;
      if (ticks >= maxTicks) {
        clearInterval(interval);
        setSpinning(false);
      }
    }, 65);
  };

  const handleShuffleOrder = () => {
    if (items.length === 0 || spinning) return;
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setPicked(null);
    setShuffledOrder(copy);
  };

  const handleCopyWhatsApp = async () => {
    const label =
      pool === "ppl"
        ? "Urutan Presentasi Tim PPL"
        : `Urutan Presentasi Kelas ${pool}`;
    const text =
      shuffledOrder.length > 0
        ? `*${label}*\n` +
          shuffledOrder.map((name, idx) => `${idx + 1}. ${name}`).join("\n")
        : picked
        ? `*Terpilih (${pool === "ppl" ? "Tim PPL" : `Kelas ${pool}`}):* ${picked}`
        : "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const resetResults = () => {
    setPicked(null);
    setShuffledOrder([]);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 text-center">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
            Utilitas Kelas
          </span>
          <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Spinner &amp; Pengacak Urutan Presentasi
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Pilih peserta atau acak urutan tampil dari data resmi angkatan.
          </p>
        </div>

        {/* Pool Selector */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
          {(
            [
              { id: "A", label: `Kelas A (${members.filter((m) => m.rombel === "A").length})` },
              { id: "B", label: `Kelas B (${members.filter((m) => m.rombel === "B").length})` },
              { id: "ppl", label: `Tim PPL (${schools.length})` },
            ] as { id: PoolMode; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setPool(opt.id);
                resetResults();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                pool === opt.id
                  ? "bg-upi-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Display Stage */}
        <div className="min-h-[120px] rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-6 flex flex-col items-center justify-center">
          {picked ? (
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono uppercase tracking-widest text-tech-600 dark:text-tech-400">
                {spinning ? "Mengacak..." : "Terpilih"}
              </span>
              <p
                className={`text-xl sm:text-2xl font-extrabold transition-colors ${
                  spinning
                    ? "text-slate-500 dark:text-slate-400"
                    : "text-upi-600 dark:text-upi-400"
                }`}
              >
                {picked}
              </p>
            </div>
          ) : shuffledOrder.length > 0 ? (
            <ol className="w-full text-left grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              {shuffledOrder.map((name, idx) => (
                <li key={`${name}-${idx}`} className="flex items-center gap-2 py-0.5">
                  <span className="w-5 h-5 rounded-md bg-upi-100 dark:bg-upi-950/70 text-upi-700 dark:text-upi-300 font-mono font-bold text-[11px] inline-flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="truncate font-medium">{name}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-slate-400 dark:text-slate-500">
              Klik tombol di bawah untuk memutar spinner atau mengacak urutan.
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={spinning || items.length === 0}
            onClick={handleSpinOne}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-upi-600 hover:bg-upi-700 disabled:opacity-50 text-white transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>{spinning ? "Memutar..." : "Pilih 1 Acak"}</span>
          </button>

          <button
            type="button"
            disabled={spinning || items.length === 0}
            onClick={handleShuffleOrder}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors"
          >
            <Shuffle className="w-4 h-4" />
            <span>Acak Semua Urutan</span>
          </button>

          {(picked || shuffledOrder.length > 0) && !spinning && (
            <>
              <button
                type="button"
                onClick={handleCopyWhatsApp}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Tersalin" : "Salin ke WA"}</span>
              </button>
              <button
                type="button"
                onClick={resetResults}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
