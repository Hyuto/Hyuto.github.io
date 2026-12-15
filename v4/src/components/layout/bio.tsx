import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Bio() {
  return (
    <section aria-label="Author bio" className="flex items-center gap-4">
      <Link
        href="/about/"
        prefetch={false}
        aria-label={`About ${siteConfig.author.name}`}
        className="shrink-0 rounded-full"
      >
        <Image
          src="/images/profile-pic.png"
          alt={siteConfig.author.name}
          width={50}
          height={50}
          priority
          className="border-border size-[50px] rounded-full border object-cover"
        />
      </Link>
      <p className="text-foreground m-0 text-sm leading-relaxed sm:text-base">
        Written by <strong className="text-heading font-bold">{siteConfig.author.name}</strong>{" "}
        {siteConfig.author.summary}{" "}
        <Link
          href="/about/"
          prefetch={false}
          className="text-primary decoration-primary/60 hover:decoration-primary underline underline-offset-4"
        >
          About me!
        </Link>
      </p>
    </section>
  );
}
