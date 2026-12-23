import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono, Literata } from "next/font/google";
import "@/app/globals.css";
import { ThemeProvider } from "@/shared/providers/theme-provider/theme-provider";

const literata = Literata({
  subsets: ["latin"],
  variable: "--font-literata",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "crab_blog — Dev, DevOps & Cybersegurança",
    template: "%s | crab_blog",
  },
  description:
    "Caderno público de engenharia, cronologia de aprendizado, post-mortems, write-ups de cybersegurança e decisões arquiteturais.",
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "crab_blog",
    title: "crab_blog — Dev, DevOps & Cybersegurança",
    description:
      "Caderno público de engenharia, cronologia de aprendizado, post-mortems, write-ups de cybersegurança e decisões arquiteturais.",
  },
  twitter: {
    card: "summary_large_image",
    title: "crab_blog — Dev, DevOps & Cybersegurança",
    description:
      "Caderno público de engenharia, cronologia de aprendizado, post-mortems, write-ups de cybersegurança e decisões arquiteturais.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${literata.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-bg-primary text-text-primary antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
