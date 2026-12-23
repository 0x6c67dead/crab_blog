import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getContentBySlug,
  loadAllContent,
  loadTils,
} from "@/server/services/content.service";
import { TagPill } from "@/shared/components/atoms/tag-pill/tag-pill";
import { BacklinksPanel } from "@/shared/components/molecules/backlinks-panel/backlinks-panel";
import { CopyMarkdownAction } from "@/shared/components/molecules/copy-markdown-action/copy-markdown-action";
import { MdxRenderer } from "@/shared/components/molecules/mdx-renderer/mdx-renderer";
import { PostEngagement } from "@/shared/components/organisms/post-engagement/post-engagement";
import type { BacklinkRef } from "@/shared/types/content.types";
import { formatDatePtBr } from "@/shared/utils/date.utils";
import { buildArticleJsonLd } from "@/shared/utils/seo.utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function generateStaticParams() {
  return loadTils().map((til) => ({ slug: til.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const til = getContentBySlug("til", slug);
  if (!til) {
    return { title: "Nota TIL não encontrada" };
  }

  const title = `TIL: ${til.frontmatter.title}`;

  return {
    title,
    description: til.frontmatter.summary,
    keywords: til.frontmatter.tags,
    alternates: { canonical: til.href },
    openGraph: {
      title,
      description: til.frontmatter.summary,
      type: "article",
      url: til.href,
      locale: "pt_BR",
      siteName: "crab_blog",
      publishedTime: til.frontmatter.publishedAt,
      modifiedTime: til.frontmatter.updatedAt ?? til.frontmatter.publishedAt,
      tags: til.frontmatter.tags,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: til.frontmatter.summary,
    },
  };
}

export default async function TilDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const til = getContentBySlug("til", slug);
  if (!til) {
    notFound();
  }

  const allItems = loadAllContent();
  const outboundRelated: BacklinkRef[] = til.outboundSlugs
    .map((targetSlug) => allItems.find((item) => item.slug === targetSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      slug: item.slug,
      kind: item.kind,
      title: item.frontmatter.title,
      pillar: item.frontmatter.pillar,
      template: item.frontmatter.template,
      publishedAt: item.frontmatter.publishedAt,
      href: item.href,
    }));

  const articleJsonLd = buildArticleJsonLd(til, SITE_URL);

  return (
    <article className="mx-auto w-full max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <Link
        href="/til"
        className="mb-8 inline-flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Notas TIL
      </Link>

      <header className="border-b border-border-subtle pb-7">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <time
            dateTime={til.frontmatter.publishedAt}
            className="rounded-sm bg-accent-subtle px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-accent-foreground"
          >
            {formatDatePtBr(til.frontmatter.publishedAt)}
          </time>
          <span className="text-xs uppercase tracking-wider text-text-muted">
            TIL · {til.frontmatter.pillar} · {til.readingTimeMinutes} min
          </span>
        </div>

        <h1 className="text-2xl font-bold leading-[1.15] tracking-tight text-text-primary sm:text-3xl md:text-4xl">
          {til.frontmatter.title}
        </h1>
      </header>

      <div className="mt-9">
        <MdxRenderer source={til.body} />
      </div>

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6">
        <div className="flex flex-wrap gap-1.5">
          {til.frontmatter.tags.map((tag) => (
            <TagPill key={tag} tag={tag} />
          ))}
        </div>
        <CopyMarkdownAction rawMarkdown={til.rawContent} />
      </footer>

      <BacklinksPanel
        backlinks={til.backlinks}
        outboundRelated={outboundRelated}
      />

      <PostEngagement slug={til.slug} />
    </article>
  );
}
