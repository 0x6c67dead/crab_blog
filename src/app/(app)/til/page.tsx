import type { Metadata } from "next";
import { loadTils } from "@/server/services/content.service";
import { TilCard } from "@/shared/components/molecules/til-card/til-card";

export const metadata: Metadata = {
  title: "TIL — Notas Rápidas & Devlog",
  description:
    "Aprendizados técnicos curtos e diretos registrados no dia a dia para consulta rápida e revisão.",
  alternates: { canonical: "/til" },
};

export default function TilListPage() {
  const tils = loadTils();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-accent-primary">TIL</p>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Notas Rápidas (TIL / Devlog)
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Registros curtos, comandos úteis e detalhes sutis descobertos durante
          estudos e projetos — sem atrito para manter constância cronológica.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {tils.map((til) => (
          <TilCard key={til.slug} item={til} />
        ))}
      </div>
    </div>
  );
}
