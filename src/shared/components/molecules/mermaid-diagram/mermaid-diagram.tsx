"use client";

import { useEffect, useId, useState } from "react";
import { useTheme } from "next-themes";

export interface MermaidDiagramProps {
  chart: string;
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const rawId = useId();
  const safeId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: resolvedTheme === "light" ? "neutral" : "dark",
          fontFamily: "var(--font-reading), Georgia, serif",
        });

        const result = await mermaid.render(
          `${safeId}-${resolvedTheme ?? "dark"}`,
          chart,
        );
        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Não foi possível renderizar o diagrama Mermaid.");
        }
      }
    }

    renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [chart, resolvedTheme, safeId]);

  if (error) {
    return (
      <div className="my-6 rounded-sm border border-border-subtle bg-bg-surface p-4 text-xs text-text-secondary">
        <p className="mb-2 font-semibold text-text-primary">{error}</p>
        <pre className="overflow-x-auto font-mono">{chart}</pre>
      </div>
    );
  }

  return (
    <div className="my-6 overflow-x-auto rounded-sm border border-border-subtle bg-bg-surface p-5">
      {svg ? (
        <div
          className="flex justify-center [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <p className="text-center text-xs text-text-muted">
          Renderizando diagrama...
        </p>
      )}
    </div>
  );
}
