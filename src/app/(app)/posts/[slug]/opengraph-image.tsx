import { ImageResponse } from "next/og";
import { getPostBySlug, loadPosts } from "@/server/services/content.service";
import { CRAB_LOGO_PATH } from "@/shared/components/atoms/crab-logo/crab-logo";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return loadPosts().map((post) => ({ slug: post.slug }));
}

export default async function PostOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  const title = post?.frontmatter.title ?? "crab_blog";
  const pillar = post?.frontmatter.pillar.toUpperCase() ?? "TECH";
  const template = post?.frontmatter.template.toUpperCase() ?? "ARTICLE";
  const readingTime = post ? `${post.readingTimeMinutes} MIN` : "";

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
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "22px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="36"
              height="36"
            >
              <path fill="#d97742" d={CRAB_LOGO_PATH} />
            </svg>
            <span style={{ color: "#d97742" }}>crab_blog</span>
          </div>
          <div style={{ display: "flex", gap: "16px", color: "#aba59b" }}>
            <span>{pillar}</span>
            <span>·</span>
            <span>{template}</span>
          </div>
        </div>

        <div
          style={{
            fontSize: "54px",
            fontWeight: 700,
            lineHeight: 1.15,
            maxWidth: "1020px",
            color: "#e89d62",
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#7d786f",
          }}
        >
          <span>{post?.frontmatter.publishedAt ?? ""}</span>
          <span>{readingTime}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
