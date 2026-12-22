import { Languages } from "lucide-react";
import Link from "next/link";
import { getPostLocaleUrl } from "@/i18n/hreflang";
import { LOCALE_LABELS, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";

interface LanguageSwitcherProps {
  slug: string;
  currentLocale: Locale;
  originalLocale: Locale;
  availableLocales: readonly Locale[];
}

export function LanguageSwitcher({
  slug,
  currentLocale,
  originalLocale,
  availableLocales,
}: LanguageSwitcherProps) {
  if (availableLocales.length <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Post languages"
      className="flex flex-wrap items-center gap-2 font-sans text-xs"
    >
      <Languages className="text-muted-foreground size-4" aria-hidden="true" />
      {availableLocales.map((locale) => {
        const isCurrent = locale === currentLocale;
        const href = getPostLocaleUrl(slug, locale, originalLocale);

        return (
          <Link
            key={locale}
            href={href}
            hrefLang={locale}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-md border px-3 py-1 font-medium no-underline transition-colors",
              isCurrent
                ? "bg-badge text-badge-foreground border-transparent"
                : "border-border bg-background text-foreground hover:bg-accent",
            )}
          >
            {LOCALE_LABELS[locale]}
          </Link>
        );
      })}
    </nav>
  );
}
