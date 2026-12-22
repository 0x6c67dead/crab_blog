import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs uppercase tracking-widest text-accent-primary">
        404 · Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-text-primary">
        Conteúdo não encontrado
      </h1>
      <p className="mt-3 max-w-md text-sm text-text-secondary">
        O artigo, nota TIL ou trilha que você procura não existe ou ainda está
        em rascunho.
      </p>
      <div className="mt-6 flex items-center gap-3 text-xs">
        <Link
          href="/"
          className="rounded-sm border border-accent-primary bg-accent-subtle px-4 py-2 text-accent-foreground hover:opacity-90"
        >
          Voltar para a home
        </Link>
        <Link
          href="/timeline"
          className="rounded-sm border border-border-subtle bg-bg-surface px-4 py-2 text-text-secondary hover:text-text-primary"
        >
          Explorar /timeline
        </Link>
      </div>
    </div>
  );
}
