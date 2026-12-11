import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 pt-24 pb-16 bg-tech-grid">
      <div className="max-w-md w-full glass-card rounded-3xl p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-upi-50 dark:bg-upi-950/70 text-upi-600 dark:text-upi-400 flex items-center justify-center mx-auto mb-4">
          <Compass className="w-7 h-7" />
        </div>
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-upi-600 dark:text-upi-400">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Tautan yang kamu tuju tidak tersedia atau mungkin sudah dipindahkan.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/academic"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Info Akademik</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
