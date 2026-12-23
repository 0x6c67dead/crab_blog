import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getContentBySlug,
  getSeriesBySlug,
  loadAllContent,
  loadPosts,
} from "@/server/services/content.service";
import { TagPill } from "@/shared/components/atoms/tag-pill/tag-pill";
import { BacklinksPanel } from "@/shared/components/molecules/backlinks-panel/backlinks-panel";
import { CopyMarkdownAction } from "@/shared/components/molecules/copy-markdown-action/copy-markdown-action";
import { MdxRenderer } from "@/shared/components/molecules/mdx-renderer/mdx-renderer";
import { SeriesStepper } from "@/shared/components/molecules/series-stepper/series-stepper";
import { TableOfContents } from "@/shared/components/molecules/table-of-contents/table-of-contents";
import { PostEngagement } from "@/shared/components/organisms/post-engagement/post-engagement";
import type { BacklinkRef } from "@/shared/types/content.types";
import { formatDatePtBr } from "@/shared/utils/date.utils";
import { buildArticleJsonLd } from "@/shared/utils/seo.utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function generateStaticParams() {
  return loadPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getContentBySlug("post", slug);
  if (!post) {
    return { title: "Artigo não encontrado" };
  }

  return {
    title: post.frontmatter.title,
    description: post.frontmatter.summary,
    keywords: post.frontmatter.tags,
    alternates: { canonical: post.href },
    openGraph: {
      title: post.frontmatter.title,
      description: post.frontmatter.summary,
      type: "article",
      url: post.href,
      locale: "pt_BR",
      siteName: "crab_blog",
      publishedTime: post.frontmatter.publishedAt,
      modifiedTime: post.frontmatter.updatedAt ?? post.frontmatter.publishedAt,
      tags: post.frontmatter.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.frontmatter.title,
      description: post.frontmatter.summary,
    },
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getContentBySlug("post", slug);
  if (!post) {
    notFound();
  }

  const series = post.frontmatter.series
    ? getSeriesBySlug(post.frontmatter.series)
    : null;

  const allItems = loadAllContent();
  const outboundRelated: BacklinkRef[] = post.outboundSlugs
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

  const articleJsonLd = buildArticleJsonLd(post, SITE_URL);

  return (
    <div className="relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <article className="mx-auto w-full max-w-3xl">
        <Link
          href="/posts"
          className="mb-8 inline-flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Artigos
        </Link>

        <header className="border-b border-border-subtle pb-8">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <time
              dateTime={post.frontmatter.publishedAt}
              className="rounded-sm bg-accent-subtle px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-accent-foreground"
            >
              {formatDatePtBr(post.frontmatter.publishedAt)}
            </time>
            {post.frontmatter.updatedAt ? (
              <span className="text-xs font-medium text-accent-primary">
                Atualizado em {formatDatePtBr(post.frontmatter.updatedAt)}
              </span>
            ) : null}
            <span className="text-xs uppercase tracking-wider text-text-muted">
              {post.frontmatter.pillar} · {post.readingTimeMinutes} min
            </span>
            {post.frontmatter.draft ? (
              <span className="rounded-sm border border-border-strong bg-bg-elevated px-2 py-0.5 text-[11px] uppercase tracking-wider text-text-muted">
                Draft
              </span>
            ) : null}
          </div>

          <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-text-primary sm:text-4xl md:text-5xl">
            {post.frontmatter.title}
          </h1>
        </header>

        <div className="mt-10">
          <MdxRenderer source={post.body} />
        </div>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6">
          <div className="flex flex-wrap gap-1.5">
            {post.frontmatter.tags.map((tag) => (
              <TagPill key={tag} tag={tag} href={`/posts?tag=${tag}`} />
            ))}
          </div>
          <CopyMarkdownAction rawMarkdown={post.rawContent} />
        </footer>

        {series ? (
          <SeriesStepper series={series} currentSlug={post.slug} />
        ) : null}

        <BacklinksPanel
          backlinks={post.backlinks}
          outboundRelated={outboundRelated}
        />

        <PostEngagement slug={post.slug} />
      </article>

      <aside className="hidden xl:absolute xl:inset-y-0 xl:left-[calc(50%+26rem)] xl:block xl:w-44 2xl:w-52">
        <TableOfContents headings={post.headings} />
      </aside>
    </div>
  );
}
