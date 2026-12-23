import type { Metadata } from "next";
import {
  buildTimelineGroups,
  loadAllContent,
} from "@/server/services/content.service";
import { TimelineFeed } from "@/shared/components/organisms/timeline-feed/timeline-feed";

export const metadata: Metadata = {
  title: "Timeline Cronológica",
  description:
    "Linha do tempo completa conectando artigos técnicos, post-mortems, write-ups e notas TIL em ordem cronológica.",
  alternates: { canonical: "/timeline" },
};

export default function TimelinePage() {
  const allItems = loadAllContent();
  const groups = buildTimelineGroups(allItems);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-accent-primary">
          Timeline
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Cronologia de Evolução
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Registro temporal unificado de estudos profundos, investigações de
          incidentes, write-ups e aprendizados rápidos para acompanhar minha
          evolução técnica.
        </p>
      </header>

      <TimelineFeed groups={groups} />
    </div>
  );
}
