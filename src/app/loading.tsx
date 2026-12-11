import React from "react";

export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-8 animate-pulse">
      <div className="space-y-3">
        <div className="h-6 w-48 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-10 w-3/4 max-w-md rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-full max-w-xl rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="h-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-1/2 rounded bg-slate-200/70 dark:bg-slate-800/70" />
              </div>
            </div>
            <div className="h-3 w-full rounded bg-slate-200/70 dark:bg-slate-800/70" />
            <div className="h-3 w-4/5 rounded bg-slate-200/70 dark:bg-slate-800/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
