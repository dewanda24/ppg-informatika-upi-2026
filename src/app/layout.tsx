import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AnnouncementHub } from "@/components/AnnouncementHub";
import { SeasonalOverlay } from "@/components/SeasonalOverlay";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getPublicNotices, getSiteSettings } from "@/lib/data";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const ogImage = settings.hero_image_url || "/images/hero-class.svg";
  const siteTitle = `${settings.site_name} — PPG Calon Guru Informatika dan PPLG UPI`;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: siteTitle,
      template: `%s | ${settings.site_name}`,
    },
    description: `${settings.tagline} Portal angkatan mahasiswa ${settings.cohort_label} ${settings.university}.`,
    openGraph: {
      title: siteTitle,
      description: settings.tagline,
      siteName: settings.site_name,
      url: baseUrl,
      type: "website",
      locale: "id_ID",
      images: [
        {
          url: ogImage,
          width: 1600,
          height: 900,
          alt: `Foto Angkatan ${settings.site_name} ${settings.university}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: settings.tagline,
      images: [ogImage],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, publicNotices] = await Promise.all([
    getSiteSettings(),
    getPublicNotices(),
  ]);

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('syntax26-theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col">
        <ThemeProvider>
          <SmoothScroll />
          <SeasonalOverlay />
          <Navbar siteName={settings.site_name} notices={publicNotices} />
          <AnnouncementHub notices={publicNotices} />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} />
        </ThemeProvider>
      </body>
    </html>
  );
}
