import Link from "next/link";
import { Rss } from "lucide-react";
import { CrabLogo } from "@/shared/components/atoms/crab-logo/crab-logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border-subtle bg-bg-surface/40">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-2 font-medium text-text-secondary">
            <CrabLogo className="h-4 w-4 text-accent-primary" />
            <span>crab_blog · Dev · DevOps · Cybersegurança</span>
          </p>
          <p>
            Conteúdo versionado em Markdown/GFM canônico para aprendizado,
            revisão contínua e exportação livre.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link href="/sobre" className="hover:text-text-primary">
            Sobre
          </Link>
          <Link href="/timeline" className="hover:text-text-primary">
            Timeline
          </Link>
          <Link href="/series" className="hover:text-text-primary">
            Séries
          </Link>
          <a
            href="https://github.com/0x6c67dead"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-text-primary"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1-.02-1.96-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            GitHub
          </a>
          <Link
            href="/feed.xml"
            className="inline-flex items-center gap-1 text-accent-primary underline underline-offset-4 hover:text-accent-hover"
          >
            <Rss className="h-3.5 w-3.5" />
            RSS
          </Link>
        </div>
      </div>
    </footer>
  );
}
