"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { CrabLogo } from "@/shared/components/atoms/crab-logo/crab-logo";
import { ThemeToggle } from "@/shared/components/atoms/theme-toggle/theme-toggle";
import { CONTENT_LIMITS } from "@/shared/schemas/content.schema";
import { buildDuckDuckGoSearchUrl } from "@/shared/utils/search.utils";

const NAV_ITEMS = [
  { href: "/", label: "Blog" },
  { href: "/timeline", label: "Timeline" },
  { href: "/sobre", label: "Sobre" },
] as const;

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/posts/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }

    const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    const siteUrl = configuredUrl || window.location.origin;
    const searchUrl = buildDuckDuckGoSearchUrl(trimmed, siteUrl);
    window.open(searchUrl, "_blank", "noopener,noreferrer");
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
              const isActive = isNavItemActive(pathname, item.href);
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
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            className="flex h-8 w-36 items-center gap-1.5 rounded-sm border border-border-subtle bg-bg-surface px-2.5 text-xs text-text-secondary transition-colors focus-within:border-accent-primary hover:border-border-strong sm:w-52"
          >
            <Search
              className="h-3.5 w-3.5 shrink-0 text-text-muted"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.blur();
                }
              }}
              maxLength={CONTENT_LIMITS.QUERY_MAX}
              placeholder="Buscar..."
              aria-label="Buscar no blog via DuckDuckGo"
              className="w-full min-w-0 bg-transparent text-xs text-text-primary outline-none placeholder:text-text-muted"
            />
            <kbd className="hidden shrink-0 rounded-sm border border-border-subtle bg-bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-text-muted sm:inline">
              ⌘K
            </kbd>
          </form>

          <ThemeToggle />
        </div>
      </div>

      <nav
        aria-label="Navegação mobile"
        className="flex items-center gap-1 overflow-x-auto border-t border-border-subtle px-4 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = isNavItemActive(pathname, item.href);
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
