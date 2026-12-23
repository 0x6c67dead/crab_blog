import type { Metadata } from "next";
import { loadAllSeries } from "@/server/services/content.service";
import { SeriesCard } from "@/shared/components/molecules/series-card/series-card";

export const metadata: Metadata = {
  title: "Séries & Trilhas",
  description:
    "Jornadas técnicas organizadas em capítulos sequenciais de projeto e estudo.",
  alternates: { canonical: "/series" },
};

export default function SeriesListPage() {
  const allSeries = loadAllSeries();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-accent-primary">
          Séries
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Séries &amp; Trilhas de Projeto
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Projetos reais e temas complexos quebrados em capítulos ordenados,
          desde a concepção arquitetural até operação em produção.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {allSeries.map((entry) => (
          <SeriesCard key={entry.definition.slug} series={entry} />
        ))}
      </div>
    </div>
  );
}
