import Link from "next/link";

export interface TagPillProps {
  tag: string;
  href?: string;
  active?: boolean;
}

export function TagPill({ tag, href, active = false }: TagPillProps) {
  const baseClass = active
    ? "inline-flex items-center rounded-sm border border-accent-primary bg-accent-subtle px-2 py-0.5 text-xs text-accent-foreground transition-colors"
    : "inline-flex items-center rounded-sm border border-border-subtle bg-bg-surface px-2 py-0.5 text-xs text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary";

  if (href) {
    return (
      <Link href={href} className={baseClass}>
        #{tag}
      </Link>
    );
  }

  return <span className={baseClass}>#{tag}</span>;
}
