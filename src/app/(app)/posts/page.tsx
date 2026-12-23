import { Suspense } from "react";
import type { Metadata } from "next";
import { loadPosts } from "@/server/services/content.service";
import { PostCatalog } from "@/shared/components/organisms/post-catalog/post-catalog";

export const metadata: Metadata = {
  title: "Artigos",
  description:
    "Deep dives, post-mortems, write-ups de cybersegurança e decisões de arquitetura.",
  alternates: { canonical: "/posts" },
};

export default function PostsPage() {
  const posts = loadPosts();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-accent-primary">
          Artigos
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Artigos Técnicos
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Estudos aprofundados estruturados em modelos reais de engenharia:
          Deep Dives, Post-mortems, Write-ups de segurança e RFCs/ADRs.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-sm border border-border-subtle bg-bg-surface/50 p-6 text-xs text-text-muted">
            Carregando catálogo...
          </div>
        }
      >
        <PostCatalog posts={posts} />
      </Suspense>
    </div>
  );
}
