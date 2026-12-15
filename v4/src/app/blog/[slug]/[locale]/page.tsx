import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/components/post/post-view";
import { buildPostMetadata } from "@/i18n/hreflang";
import { isLocale } from "@/i18n/locales";
import { getAdjacentPosts, getAllTranslationParams, getPost } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTranslationParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  if (!isLocale(locale)) return {};
  const post = getPost(slug, locale);
  if (!post) return {};

  return buildPostMetadata(post);
}

export default async function TranslatedBlogPostPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const post = getPost(slug, locale);
  if (!post || !post.isTranslation) {
    notFound();
  }

  const { previous, next } = getAdjacentPosts(slug);
  return <PostView post={post} previous={previous} next={next} />;
}
