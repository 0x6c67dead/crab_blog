import type { HeadingItem } from "@/shared/types/content.types";

export interface TableOfContentsProps {
  headings: HeadingItem[];
}

export function TableOfContents({ headings }: TableOfContentsProps) {
  if (headings.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Sumário do artigo"
      className="sticky top-24 hidden max-h-[calc(100vh-8rem)] overflow-y-auto lg:block"
    >
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
        Neste artigo
      </p>
      <ul className="space-y-2 border-l border-border-subtle pl-3 text-xs">
        {headings.map((heading) => (
          <li
            key={heading.slug}
            className={heading.depth === 3 ? "pl-3" : undefined}
          >
            <a
              href={`#${heading.slug}`}
              className="block leading-snug text-text-secondary transition-colors hover:text-accent-primary"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
