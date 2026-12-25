"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Snowflake, Sparkles, PartyPopper } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { CELEBRATE_EVENT, useSeasonalState } from "@/lib/seasonal";

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  amp: number;
  opacity: number;
  layer: 0 | 1 | 2;
  kind: "dot" | "glyph" | "bokeh";
  glyph: string;
  rot: number;
  rotSpeed: number;
  tint: "snow" | "gold" | "crimson" | "indigo";
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
  color: string;
}

const GLYPHS = ["❄", "*", "·", "{}"];
const CHRISTMAS_LIGHTS = ["#f59e0b", "#e83e56", "#10b981", "#fbbf24", "#e83e56", "#34d399"];
const NEWYEAR_LIGHTS = ["#fbbf24", "#818cf8", "#f8fafc", "#f59e0b", "#a5b4fc", "#fde68a"];

function makeFlake(w: number, h: number, mode: "christmas" | "newyear", randomY: boolean): Flake {
  const layerPick = Math.random();
  const layer: 0 | 1 | 2 = layerPick < 0.45 ? 0 : layerPick < 0.82 ? 1 : 2;
  const roll = Math.random();

  let kind: Flake["kind"] = "dot";
  if (roll < 0.09) kind = "glyph";
  else if (mode === "christmas" && roll > 0.91 && layer === 0) kind = "bokeh";

  let tint: Flake["tint"] = "snow";
  const tintRoll = Math.random();
  if (mode === "christmas") {
    if (kind === "bokeh") tint = tintRoll < 0.72 ? "gold" : "crimson";
    else if (tintRoll < 0.09) tint = "gold";
  } else {
    if (tintRoll < 0.24) tint = "gold";
    else if (tintRoll < 0.36) tint = "indigo";
  }

  const baseSpeed = mode === "christmas" ? [0.38, 0.72, 1.15][layer] : [0.28, 0.55, 0.9][layer];
  const baseRadius = kind === "bokeh" ? 10 + Math.random() * 14 : [1.3, 2.2, 3.3][layer] + Math.random() * 1.1;

  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -12 - Math.random() * 36,
    r: baseRadius,
    vy: baseSpeed * (0.85 + Math.random() * 0.4),
    vx: (Math.random() - 0.5) * 0.22,
    phase: Math.random() * Math.PI * 2,
    amp: [0.22, 0.4, 0.65][layer] + Math.random() * 0.15,
    opacity:
      kind === "bokeh"
        ? 0.09 + Math.random() * 0.09
        : [0.36, 0.58, 0.82][layer] * (0.85 + Math.random() * 0.25),
    layer,
    kind,
    glyph: GLYPHS[Math.floor(Math.random() * (layer === 2 ? 2 : GLYPHS.length))],
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.015,
    tint,
  };
}

export function SeasonalOverlay() {
  const pathname = usePathname();
  const { theme } = useTheme();
  const { enabled, mode, isEveOrDay, reducedMotion, year, nextYear } = useSeasonalState();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  const loggedRef = useRef(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Fun minimal DevTools Easter Egg for Informatics students
  useEffect(() => {
    if (!enabled || loggedRef.current) return;
    loggedRef.current = true;
    const msg =
      mode === "christmas"
        ? `Selamat Natal ${year} & Menyongsong ${nextYear}! — Warm wishes from SYNTAX '26`
        : `Selamat Tahun Baru ${nextYear}! Semoga semangat belajar & mengajar terus menyala — SYNTAX '26`;
    console.log(
      `%c❄ SYNTAX '26 Festive Mode %c ${msg}`,
      "background:#c81e3a;color:#fff;font-weight:700;padding:2px 6px;border-radius:4px;",
      "color:#6366f1;font-weight:600;padding:2px 4px;"
    );
  }, [enabled, mode, year, nextYear]);

  useEffect(() => {
    if (!enabled || mode === "off" || reducedMotion || pathname?.startsWith("/admin")) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let paused = document.hidden;
    let time = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    const sparks: Spark[] = [];

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();

    const isMobile = () => width < 640;
    const targetCount = () => {
      if (mode === "newyear") return isMobile() ? 24 : 52;
      return isMobile() ? 32 : 72;
    };

    let flakes: Flake[] = Array.from({ length: targetCount() }, () =>
      makeFlake(width, height, mode, true)
    );

    const spawnBurst = (cx?: number, cy?: number) => {
      const originX = cx ?? width * (0.2 + Math.random() * 0.6);
      const originY = cy ?? height * (0.14 + Math.random() * 0.34);
      const palette =
        mode === "christmas"
          ? ["#fde68a", "#ffffff", "#f36d7f", "#6ee7b7"]
          : ["#fde68a", "#f59e0b", "#a5b4fc", "#ffffff", "#f36d7f"];
      const count = isMobile() ? 22 : 34;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 1.4 + Math.random() * 2.8;
        sparks.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          life: 0,
          maxLife: 48 + Math.random() * 34,
          r: 1.6 + Math.random() * 1.8,
          color: palette[i % palette.length],
        });
      }
    };

    const getHeroBottom = () => {
      const heroEl = document.querySelector<HTMLElement>('[data-seasonal-dark-hero="true"]');
      if (!heroEl) return 0;
      return heroEl.getBoundingClientRect().bottom;
    };

    let autoFireworkTimer = isEveOrDay ? 120 : 0;

    const render = () => {
      if (paused) return;
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === "dark";
      const heroBottom = getHeroBottom();

      // Gentle occasional fireworks on New Year's Eve / Day
      if (mode === "newyear" && isEveOrDay) {
        autoFireworkTimer -= 1;
        if (autoFireworkTimer <= 0) {
          spawnBurst();
          autoFireworkTimer = 180 + Math.floor(Math.random() * 180);
        }
      }

      // Draw snow & seasonal particles
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const sway = Math.sin(time * (1.2 + f.layer * 0.35) + f.phase) * f.amp;
        f.x += f.vx + sway * 0.45;
        f.y += f.vy;
        f.rot += f.rotSpeed;

        // Soft desktop pointer breeze repulsion
        if (pointer.active && !isMobile()) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0 && distSq < 8100) {
            const force = (1 - Math.sqrt(distSq) / 90) * 0.45 * (0.5 + f.layer * 0.35);
            f.x += (dx / Math.sqrt(distSq)) * force;
            f.y += (dy / Math.sqrt(distSq)) * force * 0.5;
          }
        }

        if (f.y > height + 24) {
          flakes[i] = makeFlake(width, height, mode, false);
          continue;
        }
        if (f.x < -24) f.x = width + 20;
        else if (f.x > width + 24) f.x = -20;

        const overDark = isDark || f.y < heroBottom;

        if (f.kind === "bokeh") {
          if (!overDark) continue;
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
          const rgb = f.tint === "crimson" ? "243,109,127" : "253,224,71";
          const twinkle = 0.72 + Math.sin(time * 2.1 + f.phase) * 0.28;
          grad.addColorStop(0, `rgba(${rgb},${(f.opacity * twinkle).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        let fillColor: string;
        const alpha = overDark ? f.opacity : Math.min(0.88, f.opacity * 0.95);
        if (f.tint === "gold") {
          fillColor = overDark
            ? `rgba(253, 224, 71, ${alpha.toFixed(3)})`
            : `rgba(217, 119, 6, ${(alpha * 0.65).toFixed(3)})`;
        } else if (f.tint === "indigo") {
          fillColor = overDark
            ? `rgba(165, 180, 252, ${alpha.toFixed(3)})`
            : `rgba(99, 102, 241, ${(alpha * 0.52).toFixed(3)})`;
        } else {
          fillColor = overDark
            ? `rgba(248, 250, 252, ${alpha.toFixed(3)})`
            : `rgba(116, 159, 204, ${(alpha * 0.72).toFixed(3)})`;
        }

        if (f.kind === "glyph") {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.font = `${f.glyph === "{}" ? "600 " : ""}${Math.round(f.r * 3.1 + 6)}px ui-monospace, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = fillColor;
          ctx.fillText(f.glyph, 0, 0);
          ctx.restore();
        } else {
          ctx.fillStyle = fillColor;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw firework / celebration sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.968;
        s.vy = s.vy * 0.968 + 0.048;
        const progress = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = progress * (isDark || s.y < heroBottom ? 0.95 : 0.78);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (0.45 + progress * 0.65), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    const onResize = () => {
      setupSize();
      const desired = targetCount();
      if (flakes.length < desired) {
        flakes = flakes.concat(
          Array.from({ length: desired - flakes.length }, () =>
            makeFlake(width, height, mode, true)
          )
        );
      } else if (flakes.length > desired) {
        flakes.length = desired;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onCelebrate = () => {
      const bursts = isMobile() ? 2 : 3;
      for (let i = 0; i < bursts; i++) {
        window.setTimeout(() => {
          spawnBurst(
            width * (0.24 + Math.random() * 0.52),
            height * (0.18 + Math.random() * 0.28)
          );
        }, i * 240);
      }
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener(CELEBRATE_EVENT, onCelebrate);

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(CELEBRATE_EVENT, onCelebrate);
    };
  }, [enabled, mode, isEveOrDay, reducedMotion, pathname]);

  if (!enabled || mode === "off" || reducedMotion || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-30"
    />
  );
}

export function SeasonalToggleButton({
  variant = "icon",
}: {
  variant?: "icon" | "menu";
}) {
  const { isSeasonActive, enabled, mode, toggle } = useSeasonalState();
  if (!isSeasonActive) return null;

  const isChristmas = mode === "christmas";
  const Icon = isChristmas ? Snowflake : Sparkles;
  const activeLabel = isChristmas ? "Matikan efek Natal" : "Matikan efek Tahun Baru";
  const inactiveLabel = isChristmas ? "Nyalakan efek Natal" : "Nyalakan efek Tahun Baru";

  if (variant === "menu") {
    return (
      <button
        type="button"
        onClick={toggle}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
          enabled
            ? isChristmas
              ? "bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300"
              : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300"
            : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <Icon className="w-4 h-4" />
          <span>{isChristmas ? "Suasana Natal & Salju" : "Suasana Tahun Baru"}</span>
        </span>
        <span className="font-mono text-[10px] uppercase">
          {enabled ? "ON" : "OFF"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={enabled ? activeLabel : inactiveLabel}
      aria-pressed={enabled}
      title={enabled ? activeLabel : inactiveLabel}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors ${
        enabled
          ? isChristmas
            ? "border-sky-300/90 bg-sky-50 text-sky-600 hover:bg-sky-100 dark:border-sky-700/80 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60"
            : "border-amber-300/90 bg-amber-50 text-amber-600 hover:bg-amber-100 dark:border-amber-700/80 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/60"
          : "border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
      }`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

export function SeasonalLogoAccent() {
  const { enabled, mode } = useSeasonalState();
  if (!enabled || mode === "off") return null;

  if (mode === "christmas") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 28 24"
        className="pointer-events-none absolute -top-2.5 -right-2 w-6 h-5 rotate-[14deg] drop-shadow-sm"
      >
        <path
          d="M3 17C5 9 11 3 19 5c2 .5 4 2 6 5-3-1-5-1-7 1l2 6H3z"
          fill="#c81e3a"
        />
        <rect x="1" y="15.5" width="20" height="4.2" rx="2.1" fill="#ffffff" />
        <circle cx="24.5" cy="10.5" r="2.7" fill="#ffffff" />
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] text-slate-950 shadow-sm seasonal-bulb"
    >
      ✦
    </span>
  );
}

export function SeasonalFairyLights() {
  const { enabled, mode } = useSeasonalState();
  const bulbs = useMemo(() => {
    const palette = mode === "christmas" ? CHRISTMAS_LIGHTS : NEWYEAR_LIGHTS;
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      color: palette[i % palette.length],
      delay: `${((i * 0.37) % 2.8).toFixed(2)}s`,
    }));
  }, [mode]);

  if (!enabled || mode === "off") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full overflow-hidden h-3.5 -mt-[1px]"
    >
      <div className="max-w-7xl mx-auto px-4 flex items-start justify-between h-full">
        {bulbs.map((bulb, idx) => (
          <div
            key={bulb.id}
            className={`relative flex flex-col items-center ${
              idx % 2 === 1 ? "hidden sm:flex" : "flex"
            }`}
          >
            <span
              className={`w-[1px] bg-slate-400/50 dark:bg-slate-600/70 ${
                idx % 3 === 0 ? "h-1.5" : idx % 3 === 1 ? "h-1" : "h-2"
              }`}
            />
            <span
              className="w-1.5 h-1.5 rounded-full seasonal-bulb"
              style={{
                backgroundColor: bulb.color,
                boxShadow: `0 0 6px 1px ${bulb.color}`,
                animationDelay: bulb.delay,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function formatRemaining(diffMs: number): string {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (d > 0) return `${d}h ${pad(h)}j ${pad(m)}m ${pad(s)}d`;
  return `${pad(h)}j ${pad(m)}m ${pad(s)}d`;
}

export function SeasonalHeroBanner() {
  const { enabled, mode, isNewYearReached, year, nextYear, targetTimestamp, celebrate } =
    useSeasonalState();
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    if (!enabled || mode !== "newyear" || isNewYearReached) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [enabled, mode, isNewYearReached]);

  if (!enabled || mode === "off") return null;

  const isChristmas = mode === "christmas";
  const remainingMs = targetTimestamp > 0 && nowMs > 0 ? targetTimestamp - nowMs : 0;
  const countdownDone = isNewYearReached || (nowMs > 0 && remainingMs <= 0);

  return (
    <div className="mb-3 flex justify-center">
      <div
        className={`inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 max-w-full px-3.5 py-1.5 rounded-full backdrop-blur-md border text-[11px] sm:text-xs font-medium shadow-md ${
          isChristmas
            ? "bg-emerald-950/65 border-amber-300/35 text-amber-50"
            : "bg-indigo-950/70 border-amber-300/40 text-amber-50"
        }`}
      >
        {isChristmas ? (
          <>
            <Snowflake className="w-3.5 h-3.5 text-sky-200 shrink-0" />
            <span>
              Selamat Natal {year} &amp; Menyongsong Tahun Baru {nextYear}
            </span>
          </>
        ) : countdownDone ? (
          <>
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="font-bold text-amber-200">
              Selamat Tahun Baru {nextYear}!
            </span>
            <span className="hidden sm:inline text-white/85">
              • Semoga langkah di PPG semakin bermakna
            </span>
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Menuju Tahun Baru {nextYear}</span>
            {nowMs > 0 && (
              <span className="font-mono font-bold text-amber-200 tabular-nums">
                {formatRemaining(remainingMs)}
              </span>
            )}
          </>
        )}

        <button
          type="button"
          onClick={celebrate}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-[10px] sm:text-[11px] font-bold text-white transition-colors"
        >
          <PartyPopper className="w-3 h-3 text-amber-300" />
          <span>Rayakan</span>
        </button>
      </div>
    </div>
  );
}

export function SeasonalFooterNote() {
  const { enabled, mode, year, nextYear } = useSeasonalState();
  if (!enabled || mode === "off") return null;

  return (
    <div className="mb-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 px-4 py-2.5 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-slate-600 dark:text-slate-300">
      {mode === "christmas" ? (
        <>
          <Snowflake className="w-3.5 h-3.5 text-sky-500 shrink-0" />
          <span>
            Selamat Natal {year} &amp; Libur Akhir Tahun — salam hangat dari keluarga
            besar <strong>SYNTAX &apos;26</strong> Bumi Siliwangi.
          </span>
        </>
      ) : (
        <>
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            Selamat Menyongsong &amp; Merayakan Tahun Baru{" "}
            <strong>{nextYear}</strong> — semoga setiap karya &amp; pengabdian
            kita semakin berdampak.
          </span>
        </>
      )}
    </div>
  );
}
