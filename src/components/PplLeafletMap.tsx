"use client";

import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { Member, PplSchool } from "@/types/database";

// Koordinat Kampus UPI Bumi Siliwangi, Bandung
const UPI_COORDS: [number, number] = [-6.8611, 107.5944];

function escapeHtml(raw: string | null | undefined): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface PplLeafletMapProps {
  schools: PplSchool[];
  members: Member[];
  focusedSchoolId?: string | null;
}

export default function PplLeafletMap({
  schools,
  members,
  focusedSchoolId,
}: PplLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markersRef = useRef<Map<string, import("leaflet").Marker>>(new Map());

  useEffect(() => {
    let isMounted = true;
    const markers = markersRef.current;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: UPI_COORDS,
        zoom: 12,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      // Pin Kampus UPI Bumi Siliwangi
      const upiIcon = L.divIcon({
        className: "custom-upi-pin",
        html: `<div style="width:36px;height:36px;border-radius:9999px;background:#c81e3a;border:3px solid #ffffff;box-shadow:0 6px 16px rgba(200,30,58,0.45);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:11px;font-family:monospace;">UPI</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      L.marker(UPI_COORDS, { icon: upiIcon })
        .addTo(map)
        .bindPopup(
          `<div style="min-width:210px;padding:4px 2px;">
            <div style="font-size:10px;font-weight:700;color:#c81e3a;text-transform:uppercase;letter-spacing:0.06em;">LPTK Pusat • Titik Awal</div>
            <div style="font-weight:800;font-size:14px;color:#0f172a;margin-top:2px;">Universitas Pendidikan Indonesia</div>
            <div style="font-size:12px;color:#475569;margin-top:4px;">Jl. Dr. Setiabudhi No. 229, Bandung • Markas Angkatan SYNTAX '26.</div>
          </div>`
        );

      // Pin Sekolah Mitra PPL
      const boundsPoints: [number, number][] = [UPI_COORDS];

      schools.forEach((school) => {
        const assigned = members.filter((m) => m.ppl_school_id === school.id);
        const badgeText = assigned.length || escapeHtml(school.level[0]);
        const schoolIcon = L.divIcon({
          className: "custom-school-pin",
          html: `<div style="width:32px;height:32px;border-radius:12px;background:#4f46e5;border:2.5px solid #ffffff;box-shadow:0 6px 14px rgba(79,70,229,0.4);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:11px;font-family:monospace;">${badgeText}</div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const membersHtml =
          assigned.length > 0
            ? `<div style="margin-top:8px;padding-top:6px;border-top:1px solid #e2e8f0;">
                <div style="font-size:10px;font-weight:700;color:#4f46e5;margin-bottom:4px;">Mahasiswa PPL (${assigned.length}):</div>
                ${assigned
                  .map(
                    (m) =>
                      `<div style="font-size:12px;color:#1e293b;">• ${escapeHtml(m.full_name)} <span style="color:#64748b;">(Kelas ${escapeHtml(m.rombel)})</span></div>`
                  )
                  .join("")}
              </div>`
            : `<div style="margin-top:6px;font-size:11px;color:#64748b;font-style:italic;">Belum ada mahasiswa tertaut.</div>`;

        const dplHtml = school.dpl_name
          ? `<div style="font-size:11px;font-weight:600;color:#0f766e;margin-top:4px;">DPL: ${escapeHtml(school.dpl_name)}</div>`
          : "";
        const lat = Number(school.latitude);
        const lng = Number(school.longitude);
        const hasValidCoords = Number.isFinite(lat) && Number.isFinite(lng);
        const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
          `${lat},${lng}`
        )}`;
        const routeHtml = hasValidCoords
          ? `<div style="margin-top:8px;padding-top:6px;border-top:1px solid #e2e8f0;">
          <a href="${mapsUrl}" target="_blank" rel="noreferrer" style="font-size:11px;font-weight:700;color:#c81e3a;text-decoration:none;">Buka Rute Google Maps →</a>
        </div>`
          : "";

        const marker = L.marker([lat, lng], {
          icon: schoolIcon,
        })
          .addTo(map)
          .bindPopup(
            `<div style="min-width:225px;padding:4px 2px;">
              <div style="font-size:10px;font-weight:700;color:#4f46e5;text-transform:uppercase;">Sekolah Mitra • ${escapeHtml(school.level)}</div>
              <div style="font-weight:800;font-size:14px;color:#0f172a;margin-top:2px;">${escapeHtml(school.name)}</div>
              <div style="font-size:12px;color:#475569;margin-top:2px;">${escapeHtml(school.address)}</div>
              ${dplHtml}
              ${membersHtml}
              ${routeHtml}
            </div>`
          );

        markers.set(school.id, marker);
        boundsPoints.push([school.latitude, school.longitude]);
      });

      if (boundsPoints.length > 1) {
        map.fitBounds(boundsPoints, { padding: [50, 50], maxZoom: 14 });
      }

      mapRef.current = map;
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markers.clear();
    };
  }, [schools, members]);

  useEffect(() => {
    if (!focusedSchoolId || !mapRef.current) return;
    const target = schools.find((s) => s.id === focusedSchoolId);
    const marker = markersRef.current.get(focusedSchoolId);
    if (target && marker) {
      mapRef.current.flyTo([target.latitude, target.longitude], 15, {
        duration: 0.9,
      });
      marker.openPopup();
    }
  }, [focusedSchoolId, schools]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[420px] sm:h-[500px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm"
    />
  );
}
