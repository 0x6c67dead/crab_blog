"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReadingFontPreference } from "@/shared/types/content.types";

const READING_FONT_STORAGE_KEY = "crab-blog-reading-font";
const READING_FONT_EVENT = "crab-blog:reading-font-change";

interface ReadingFontContextValue {
  readingFont: ReadingFontPreference;
  setReadingFont: (font: ReadingFontPreference) => void;
}

const ReadingFontContext = createContext<ReadingFontContextValue>({
  readingFont: "literata",
  setReadingFont: () => {},
});

function isReadingFontPreference(
  value: string | null,
): value is ReadingFontPreference {
  return value === "literata" || value === "georgia" || value === "sans";
}

function subscribeReadingFont(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(READING_FONT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(READING_FONT_EVENT, callback);
  };
}

function getReadingFontSnapshot(): ReadingFontPreference {
  const saved = window.localStorage.getItem(READING_FONT_STORAGE_KEY);
  return isReadingFontPreference(saved) ? saved : "literata";
}

function getReadingFontServerSnapshot(): ReadingFontPreference {
  return "literata";
}

function ReadingFontProvider({ children }: { children: ReactNode }) {
  const readingFont = useSyncExternalStore(
    subscribeReadingFont,
    getReadingFontSnapshot,
    getReadingFontServerSnapshot,
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-reading-font", readingFont);
  }, [readingFont]);

  const setReadingFont = useCallback((font: ReadingFontPreference) => {
    window.localStorage.setItem(READING_FONT_STORAGE_KEY, font);
    document.documentElement.setAttribute("data-reading-font", font);
    window.dispatchEvent(new CustomEvent(READING_FONT_EVENT));
  }, []);

  const value = useMemo(
    () => ({ readingFont, setReadingFont }),
    [readingFont, setReadingFont],
  );

  return (
    <ReadingFontContext.Provider value={value}>
      {children}
    </ReadingFontContext.Provider>
  );
}

export function useReadingFont(): ReadingFontContextValue {
  return useContext(ReadingFontContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <ReadingFontProvider>{children}</ReadingFontProvider>
    </NextThemesProvider>
  );
}
