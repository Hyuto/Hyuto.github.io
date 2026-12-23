import type { Metadata } from "next";
import { AboutView } from "@/components/about/about-view";
import { buildAboutMetadata } from "@/i18n/hreflang";

export const metadata: Metadata = buildAboutMetadata("id");

export default function IndonesianAboutPage() {
  return <AboutView locale="id" />;
}
