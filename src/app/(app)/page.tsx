import Link from "next/link";
import { ArrowRight, CalendarClock, Layers, Sparkles } from "lucide-react";
import {
  loadAllSeries,
  loadPosts,
  loadTils,
} from "@/server/services/content.service";
import { PillarBadge } from "@/shared/components/atoms/pillar-badge/pillar-badge";
import { PostCard } from "@/shared/components/molecules/post-card/post-card";
import { SeriesCard } from "@/shared/components/molecules/series-card/series-card";
import { TilCard } from "@/shared/components/molecules/til-card/til-card";
import { PILLARS } from "@/shared/schemas/content.schema";
import { buildWebsiteJsonLd } from "@/shared/utils/seo.utils";

export default function HomePage() {
  const posts = loadPosts();
  const tils = loadTils();
  const series = loadAllSeries();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const websiteJsonLd = buildWebsiteJsonLd(siteUrl);

  return (
    <div className="space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <section className="rounded-sm border border-border-subtle bg-bg-surface/50 p-6 sm:p-8">
        <p className="text-xs uppercase tracking-widest text-accent-primary">
          Caderno Público de Engenharia
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Ideias, sistemas reais e aprendizado técnico registrados em cronologia.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary">
          Espaço dedicado a refinar escrita técnica, documentar decisões de
          arquitetura, investigar post-mortems e registrar write-ups práticos em{" "}
          <strong className="font-semibold text-text-primary">
            Desenvolvimento, DevOps e Cybersegurança
          </strong>
          .
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {PILLARS.map((pillar) => (
            <Link key={pillar} href={`/posts?pillar=${pillar}`}>
              <PillarBadge pillar={pillar} />
            </Link>
          ))}
          <Link
            href="/timeline"
            className="ml-auto inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-bg-elevated px-3 py-1.5 text-xs text-text-primary transition-colors hover:border-accent-primary hover:text-accent-primary"
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Ver cronologia completa
          </Link>
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-primary">
              Artigos Recentes
            </h2>
            <Link
              href="/posts"
              className="inline-flex items-center gap-1 text-xs text-accent-primary underline underline-offset-4 hover:text-accent-hover"
            >
              Ver todos ({posts.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4">
            {posts.slice(0, 6).map((post) => (
              <PostCard key={post.slug} item={post} />
            ))}
          </div>
        </div>

        <aside className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-primary">
                <Sparkles className="h-3.5 w-3.5 text-accent-primary" />
                Notas Rápidas (TIL)
              </h2>
              <Link
                href="/til"
                className="text-xs text-accent-primary underline underline-offset-4 hover:text-accent-hover"
              >
                Todas ({tils.length})
              </Link>
            </div>
            <div className="space-y-3">
              {tils.slice(0, 5).map((til) => (
                <TilCard key={til.slug} item={til} />
              ))}
            </div>
          </div>

          {series.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-primary">
                  <Layers className="h-3.5 w-3.5 text-accent-primary" />
                  Séries &amp; Trilhas
                </h2>
                <Link
                  href="/series"
                  className="text-xs text-accent-primary underline underline-offset-4 hover:text-accent-hover"
                >
                  Ver todas
                </Link>
              </div>
              <div className="space-y-3">
                {series.map((entry) => (
                  <SeriesCard key={entry.definition.slug} series={entry} />
                ))}
              </div>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}
