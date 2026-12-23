import type { Metadata } from "next";
import { AboutView } from "@/components/about/about-view";
import { buildAboutMetadata } from "@/i18n/hreflang";

export const metadata: Metadata = buildAboutMetadata("en");

export default function AboutPage() {
  return <AboutView locale="en" />;
}
