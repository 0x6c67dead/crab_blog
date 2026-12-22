"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { CrabLogo } from "@/shared/components/atoms/crab-logo/crab-logo";
import { ThemeToggle } from "@/shared/components/atoms/theme-toggle/theme-toggle";

const NAV_ITEMS = [
  { href: "/posts", label: "Artigos" },
  { href: "/til", label: "TIL" },
  { href: "/series", label: "Séries" },
  { href: "/timeline", label: "Timeline" },
  { href: "/sobre", label: "Sobre" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  function openSearch() {
    window.dispatchEvent(new CustomEvent("crab-blog:open-search"));
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-primary/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-text-primary transition-colors hover:text-accent-primary"
          >
            <CrabLogo className="h-6 w-6 text-accent-primary" />
            <span>crab_blog</span>
          </Link>

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    isActive
                      ? "rounded-sm bg-bg-surface px-2.5 py-1.5 text-sm font-medium text-accent-primary"
                      : "rounded-sm px-2.5 py-1.5 text-sm text-text-secondary transition-colors hover:bg-bg-surface hover:text-text-primary"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex h-8 items-center gap-2 rounded-sm border border-border-subtle bg-bg-surface px-2.5 text-xs text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
            aria-label="Abrir busca rápida"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Buscar</span>
            <kbd className="rounded-sm border border-border-subtle bg-bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />
        </div>
      </div>

      <nav
        aria-label="Navegação mobile"
        className="flex items-center gap-1 overflow-x-auto border-t border-border-subtle px-4 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                isActive
                  ? "shrink-0 rounded-sm bg-bg-surface px-2.5 py-1 text-xs font-medium text-accent-primary"
                  : "shrink-0 rounded-sm px-2.5 py-1 text-xs text-text-secondary"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
