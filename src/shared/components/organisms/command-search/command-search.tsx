"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { FileText, Search, Sparkles, X } from "lucide-react";
import type { SearchDocument } from "@/shared/types/content.types";

export function CommandSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [docs, setDocs] = useState<SearchDocument[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    }

    function handleCustomOpen() {
      setOpen(true);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("crab-blog:open-search", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("crab-blog:open-search", handleCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open || loaded) {
      return;
    }

    let cancelled = false;

    async function loadIndex() {
      try {
        const res = await fetch("/api/search-index");
        if (!res.ok) {
          return;
        }
        const data = (await res.json()) as SearchDocument[];
        if (!cancelled && Array.isArray(data)) {
          setDocs(data);
          setLoaded(true);
        }
      } catch {
        // Silencioso em caso de offline temporário
      }
    }

    loadIndex();

    return () => {
      cancelled = true;
    };
  }, [open, loaded]);

  function handleSelect(href: string) {
    setOpen(false);
    router.push(href);
  }

  if (!open) {
    return null;
  }

  const posts = docs.filter((doc) => doc.kind === "post");
  const tils = docs.filter((doc) => doc.kind === "til");

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-[12vh] backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida de artigos e notas"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-sm border border-border-strong bg-bg-elevated shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <Command label="Busca global do crab_blog" className="w-full">
          <div className="flex items-center gap-2 border-b border-border-subtle px-3.5 py-3">
            <Search className="h-4 w-4 text-text-muted" />
            <Command.Input
              autoFocus
              placeholder="Buscar artigos, TILs, tags, pilares ou seções..."
              className="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar busca"
              className="rounded-sm p-1 text-text-muted hover:bg-bg-surface hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <Command.List className="max-h-96 overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-xs text-text-muted">
              Nenhum conteúdo encontrado para essa busca.
            </Command.Empty>

            {posts.length > 0 && (
              <Command.Group
                heading="Artigos"
                className="px-1 py-1.5 text-[11px] uppercase tracking-wider text-text-muted"
              >
                {posts.map((doc) => (
                  <Command.Item
                    key={doc.slug}
                    value={`${doc.title} ${doc.summary} ${doc.pillar} ${doc.template} ${doc.tags.join(" ")} ${doc.headings.join(" ")}`}
                    onSelect={() => handleSelect(doc.href)}
                    className="mt-1 flex cursor-pointer items-start gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm text-text-primary aria-selected:bg-bg-surface aria-selected:text-accent-primary"
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{doc.title}</p>
                      <p className="truncate text-[11px] text-text-muted">
                        {doc.pillar} · {doc.template} · {doc.publishedAt}
                      </p>
                    </div>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {tils.length > 0 && (
              <Command.Group
                heading="Notas Rápidas (TIL)"
                className="mt-2 px-1 py-1.5 text-[11px] uppercase tracking-wider text-text-muted"
              >
                {tils.map((doc) => (
                  <Command.Item
                    key={doc.slug}
                    value={`${doc.title} ${doc.summary} ${doc.pillar} til ${doc.tags.join(" ")} ${doc.headings.join(" ")}`}
                    onSelect={() => handleSelect(doc.href)}
                    className="mt-1 flex cursor-pointer items-start gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm text-text-primary aria-selected:bg-bg-surface aria-selected:text-accent-primary"
                  >
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{doc.title}</p>
                      <p className="truncate text-[11px] text-text-muted">
                        {doc.pillar} · TIL · {doc.publishedAt}
                      </p>
                    </div>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
