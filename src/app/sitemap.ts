import type { MetadataRoute } from "next";

const PUBLIC_ROUTES = [
  { path: "/", priority: 1, changeFrequency: "daily" as const },
  { path: "/academic", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/members", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/mentors", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/ppl-map", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/journey", priority: 0.7, changeFrequency: "weekly" as const },
  { path: "/works", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/gallery", priority: 0.7, changeFrequency: "weekly" as const },
  { path: "/guestbook", priority: 0.6, changeFrequency: "weekly" as const },
  { path: "/peta-tugas-lms", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/faq", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/submit", priority: 0.6, changeFrequency: "monthly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const lastModified = new Date();

  return PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
