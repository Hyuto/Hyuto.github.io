import type { Metadata } from "next";
import { Bio } from "@/components/layout/bio";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "All posts",
};

export default function HomePage() {
  return (
    <div className="space-y-8">
      <Bio />
      <Separator />
      <section aria-labelledby="shell-preview-heading" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Showcase</Badge>
          <Badge variant="outline">EN</Badge>
          <Badge variant="secondary">ID</Badge>
        </div>
        <h2
          id="shell-preview-heading"
          className="text-primary m-0 font-sans text-[1.728rem] leading-[1.15] font-bold tracking-tight"
        >
          Design System &amp; Layout Shell
        </h2>
        <p className="text-muted-foreground m-0 text-sm">December 15, 2026</p>
        <p className="text-foreground m-0 text-base leading-relaxed">
          Typography pairs Montserrat headings with Merriweather body text inside a 42rem reading
          column, backed by semantic light and dark color tokens. Blog posts and ML showcases land
          in phases 3&ndash;5.
        </p>
      </section>
    </div>
  );
}
