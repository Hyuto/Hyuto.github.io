import type { Locale } from "@/i18n/locales";

interface AboutContent {
  heading: string;
  metaDescription: string;
  role: string;
  summary: string;
  resumeHref: string;
  resumeLabel: string;
  homeLabel: string;
  profileLabel: string;
  languagesLabel: string;
}

export const ABOUT_ORIGINAL_LOCALE: Locale = "en";

export const ABOUT_CONTENT: Record<Locale, AboutContent> = {
  en: {
    heading: "About Me!",
    metaDescription: "About Wahyu Setianto",
    role: "Data Engineer",
    summary:
      "Data Engineer with a Statistics background and 3+ years of experience in data. I build pipelines that turn data from multiple sources into analysis-ready data, present it through BI dashboards that are easy to understand, and now apply AI to uncover insights and deepen analysis. All of this stems from my belief that data-driven decisions have a greater impact in solving problems.",
    resumeHref: "/CV_Wahyu.pdf",
    resumeLabel: "View my resume",
    homeLabel: "Go back to the homepage",
    profileLabel: "Profile",
    languagesLabel: "Page languages",
  },
  id: {
    heading: "Tentang Saya!",
    metaDescription: "Tentang Wahyu Setianto",
    role: "Data Engineer",
    summary:
      "Data Engineer berlatar belakang Statistika dengan 3+ tahun pengalaman di bidang data. Saya membangun pipeline yang mengolah data dari berbagai sumber hingga siap pakai, menyajikannya lewat dashboard BI agar mudah dipahami, dan kini menerapkan AI untuk menggali insight dan memperdalam analisis. Semua itu berangkat dari keyakinan bahwa keputusan berbasis data lebih berdampak dalam menyelesaikan masalah.",
    resumeHref: "/CV_Wahyu_ID.pdf",
    resumeLabel: "Lihat CV saya",
    homeLabel: "Kembali ke beranda",
    profileLabel: "Profil",
    languagesLabel: "Bahasa halaman",
  },
};
