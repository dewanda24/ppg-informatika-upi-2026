"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error boundary:", error);
  }, [error]);

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-24">
      <div className="max-w-md w-full glass-card rounded-3xl p-8 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-upi-50 dark:bg-upi-950/60 text-upi-600 dark:text-upi-400 mx-auto flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          Terjadi Kendala Sementara
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Halaman gagal dimuat karena koneksi atau layanan sedang sibuk. Silakan
          coba muat ulang beberapa saat lagi.
        </p>
        {error.digest && (
          <p className="text-[11px] font-mono text-slate-400">
            Ref: {error.digest}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Coba Lagi</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
