import { FileText, Home } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: siteConfig.author.name,
  description: `About ${siteConfig.author.name}`,
  alternates: {
    canonical: "/about/",
  },
  openGraph: {
    type: "profile",
    url: `${siteConfig.url}/about/`,
    title: `${siteConfig.author.name} | ${siteConfig.title}`,
    description: `About ${siteConfig.author.name}`,
    siteName: siteConfig.title,
  },
};

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 fill-current" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.04 11.04 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.26 5.67.42.36.79 1.07.79 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function KaggleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 fill-current" aria-hidden="true">
      <path d="M18.825 23.859c-.022.092-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.589-1.448 1.374v5.111c0 .235-.117.352-.351.352H5.505c-.236 0-.354-.117-.354-.352V.353c0-.233.118-.353.354-.353h2.431c.234 0 .351.12.351.353v14.343l6.203-6.272c.165-.165.33-.246.495-.246h3.239c.144 0 .236.06.285.18.046.149.034.255-.036.315l-6.555 6.344 6.836 8.507c.095.104.117.208.07.358Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 fill-current" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { name: "GitHub", href: siteConfig.social.github, Icon: GitHubIcon },
  { name: "Kaggle", href: siteConfig.social.kaggle, Icon: KaggleIcon },
  { name: "LinkedIn", href: siteConfig.social.linkedin, Icon: LinkedInIcon },
] as const;

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-heading-strong m-0 text-center font-sans text-[2.074rem] leading-[1.15] font-black tracking-tight sm:text-[2.488rem]">
        About Me!
      </h1>

      <section aria-label="Profile" className="flex flex-col items-center space-y-6">
        <div className="flex flex-col items-center space-y-4 text-center">
          <Image
            src="/images/profile-pic.png"
            alt={siteConfig.author.name}
            width={200}
            height={200}
            priority
            className="border-border size-[200px] rounded-full border object-cover"
          />
          <h2 className="text-heading m-0 font-sans text-[1.44rem] font-bold">
            {siteConfig.author.name}
          </h2>
          <ul className="m-0 flex list-none items-center justify-center gap-2 p-0">
            {SOCIAL_LINKS.map(({ name, href, Icon }) => (
              <li key={name} className="m-0">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="text-foreground hover:bg-accent hover:text-primary inline-flex size-11 items-center justify-center rounded-md transition-colors"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-foreground m-0 text-base leading-relaxed">
          I am a Data Enthusiast who has a deep interest in data field. I believe with decision made
          based on data can have more impact in solving problems in real world. I have a lot of
          experience in processing data to gain insight and solve problems with various method (such
          as machine learning, deep learning, nlp, etc.). I have deep knowledge on several data
          analysis tools such as Python and R. I am also interested in web development to create a
          website as a hobby.
        </p>

        <div>
          <Button asChild variant="outline">
            <a href="/CV_Wahyu.pdf" target="_blank" rel="noopener noreferrer">
              <FileText className="size-4" aria-hidden="true" />
              View my resume
            </a>
          </Button>
        </div>
      </section>

      <div className="pt-2">
        <Link
          href="/"
          className="text-primary inline-flex min-h-11 items-center gap-2 font-sans text-sm no-underline hover:underline"
        >
          <Home className="size-4" aria-hidden="true" />
          Go back to the homepage
        </Link>
      </div>
    </div>
  );
}
