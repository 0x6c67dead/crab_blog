import type { SVGProps } from "react";

export const CRAB_LOGO_PATH =
  "M2 2h1v1h-1zM21 2h1v1h-1zM2 3h1v1h-1zM5 3h1v1h-1zM18 3h1v1h-1zM21 3h1v1h-1zM2 4h1v1h-1zM5 4h1v1h-1zM18 4h1v1h-1zM21 4h1v1h-1zM2 5h4v1h-4zM18 5h4v1h-4zM2 6h4v1h-4zM18 6h4v1h-4zM2 7h4v1h-4zM8 7h2v1h-2zM14 7h2v1h-2zM18 7h4v1h-4zM3 8h2v1h-2zM9 8h1v1h-1zM14 8h1v1h-1zM19 8h2v1h-2zM3 9h2v1h-2zM9 9h6v1h-6zM19 9h2v1h-2zM3 10h2v1h-2zM7 10h10v1h-10zM19 10h2v1h-2zM3 11h18v1h-18zM3 12h18v1h-18zM6 13h12v1h-12zM5 14h14v1h-14zM3 15h2v1h-2zM6 15h12v1h-12zM19 15h2v1h-2zM2 16h1v1h-1zM6 16h12v1h-12zM21 16h1v1h-1zM2 17h1v1h-1zM5 17h1v1h-1zM8 17h8v1h-8zM18 17h1v1h-1zM21 17h1v1h-1zM4 18h1v1h-1zM7 18h1v1h-1zM16 18h1v1h-1zM19 18h1v1h-1zM4 19h1v1h-1zM7 19h1v1h-1zM16 19h1v1h-1zM19 19h1v1h-1zM7 20h1v1h-1zM16 20h1v1h-1z";

export type CrabLogoProps = SVGProps<SVGSVGElement>;

export function CrabLogo({ className = "h-6 w-6", ...props }: CrabLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path fill="currentColor" d={CRAB_LOGO_PATH} />
    </svg>
  );
}
