import { ImageResponse } from "next/og";
import { CRAB_LOGO_PATH } from "@/shared/components/atoms/crab-logo/crab-logo";

export const dynamic = "force-static";
export const alt = "crab_blog — Dev, DevOps & Cybersegurança";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#1f1e1c",
          color: "#e8e4dc",
          padding: "64px",
          border: "12px solid #383530",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "28px",
            color: "#d97742",
            fontFamily: "serif",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="42"
            height="42"
          >
            <path fill="#d97742" d={CRAB_LOGO_PATH} />
          </svg>
          <span>crab_blog</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 700,
              lineHeight: 1.1,
              color: "#e89d62",
            }}
          >
            Dev · DevOps · Cybersegurança
          </div>
          <div style={{ fontSize: "28px", color: "#aba59b", lineHeight: 1.4 }}>
            Cronologia técnica, post-mortems, write-ups de segurança e decisões
            de arquitetura.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "22px",
            color: "#7d786f",
          }}
        >
          <span>Blog · Timeline · Sobre</span>
          <span>Markdown Git-First</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
