"use client";

import React from "react";
import { AlertTriangle, Trash2 } from "lucide-react";

interface AdminDeleteModalProps {
  label: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function AdminDeleteModal({
  label,
  deleting,
  onCancel,
  onConfirm,
}: AdminDeleteModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={() => !deleting && onCancel()}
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
          <strong className="text-slate-900 dark:text-white">{label}</strong>?
          Tindakan ini bersifat permanen dan tidak dapat dibatalkan.
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{deleting ? "Menghapus..." : "Ya, Hapus Permanen"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
