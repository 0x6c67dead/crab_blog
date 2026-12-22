/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState, type ComponentPropsWithoutRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export type ArticleImageProps = ComponentPropsWithoutRef<"img">;

export function ArticleImage({
  src,
  alt = "",
  title,
  className = "",
  ...rest
}: ArticleImageProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!zoomed) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setZoomed(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zoomed]);

  if (!src || typeof src !== "string") {
    return null;
  }

  return (
    <>
      <span className="my-7 block">
        <img
          src={src}
          alt={alt}
          title={title}
          loading="lazy"
          decoding="async"
          onClick={() => setZoomed(true)}
          className={`mx-auto max-h-[680px] w-auto cursor-zoom-in rounded-sm border border-border-subtle bg-bg-surface object-contain transition-opacity hover:opacity-95 ${className}`}
          {...rest}
        />
        {title ? (
          <span className="mt-2.5 block text-center text-xs italic text-text-muted">
            {title}
          </span>
        ) : null}
      </span>

      {zoomed && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={alt || "Visualização ampliada da imagem"}
              onClick={() => setZoomed(false)}
              className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
            >
              <button
                type="button"
                onClick={() => setZoomed(false)}
                aria-label="Fechar ampliação"
                className="absolute right-4 top-4 rounded-sm border border-border-strong bg-bg-elevated p-2 text-text-primary hover:bg-bg-surface"
              >
                <X className="h-4 w-4" />
              </button>
              <div
                className="flex max-h-[92vh] max-w-[94vw] flex-col items-center gap-3"
                onClick={(event) => event.stopPropagation()}
              >
                <img
                  src={src}
                  alt={alt}
                  className="max-h-[84vh] max-w-full rounded-sm border border-border-strong bg-bg-surface object-contain"
                />
                {(title || alt) && (
                  <p className="text-center text-xs text-neutral-300">
                    {title || alt}
                  </p>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
