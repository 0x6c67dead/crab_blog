import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getSeriesBySlug,
  loadAllSeries,
} from "@/server/services/content.service";
import { PillarBadge } from "@/shared/components/atoms/pillar-badge/pillar-badge";
import { PostCard } from "@/shared/components/molecules/post-card/post-card";

export function generateStaticParams() {
  return loadAllSeries().map((entry) => ({ slug: entry.definition.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const series = getSeriesBySlug(slug);
  if (!series) {
    return { title: "Série não encontrada" };
  }

  return {
    title: series.definition.title,
    description: series.definition.description,
    alternates: { canonical: `/series/${series.definition.slug}` },
  };
}

export default async function SeriesDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const series = getSeriesBySlug(slug);
  if (!series) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/series"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para séries
        </Link>

        <div className="mb-3 flex items-center gap-2">
          <PillarBadge pillar={series.definition.pillar} />
          <span className="text-xs text-text-muted">
            {series.items.length}{" "}
            {series.items.length === 1 ? "capítulo" : "capítulos"}
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          {series.definition.title}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-text-secondary">
          {series.definition.description}
        </p>
      </div>

      <ol className="space-y-4">
        {series.items.map((item, idx) => (
          <li key={item.slug} className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-primary">
              Capítulo {idx + 1}
            </p>
            <PostCard item={item} />
          </li>
        ))}
      </ol>
    </div>
  );
}
