"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Alternar tema claro e escuro"
      title={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
      className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border-subtle bg-bg-surface text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
    >
      <Sun className="hidden h-4 w-4 dark:block" />
      <Moon className="block h-4 w-4 dark:hidden" />
    </button>
  );
}
