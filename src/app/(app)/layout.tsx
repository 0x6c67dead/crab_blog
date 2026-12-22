import type { ReactNode } from "react";
import { CommandSearch } from "@/shared/components/organisms/command-search/command-search";
import { SiteFooter } from "@/shared/components/organisms/site-footer/site-footer";
import { SiteHeader } from "@/shared/components/organisms/site-header/site-header";

export default function AppShellLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <CommandSearch />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-10 sm:px-6">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
