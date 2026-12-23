import type { ComponentPropsWithoutRef } from "react";
import { compileMdxContent } from "@/server/services/mdx.service";
import { ArticleImage } from "@/shared/components/molecules/article-image/article-image";
import { MermaidDiagram } from "@/shared/components/molecules/mermaid-diagram/mermaid-diagram";

type DivProps = ComponentPropsWithoutRef<"div"> & {
  "data-mermaid-chart"?: string;
};

type TableProps = ComponentPropsWithoutRef<"table">;

function MdxDiv(props: DivProps) {
  const mermaidChart = props["data-mermaid-chart"];
  if (typeof mermaidChart === "string" && mermaidChart.length > 0) {
    return <MermaidDiagram chart={mermaidChart} />;
  }
  return <div {...props} />;
}

function MdxTable(props: TableProps) {
  return (
    <div className="my-6 w-full overflow-x-auto">
      <table {...props} />
    </div>
  );
}

export interface MdxRendererProps {
  source: string;
}

export async function MdxRenderer({ source }: MdxRendererProps) {
  const Content = await compileMdxContent(source);

  return (
    <div className="crab-prose prose prose-neutral dark:prose-invert max-w-none">
      <Content
        components={{
          div: MdxDiv as unknown as React.ComponentType<Record<string, unknown>>,
          img: ArticleImage as unknown as React.ComponentType<Record<string, unknown>>,
          table: MdxTable as unknown as React.ComponentType<Record<string, unknown>>,
        }}
      />
    </div>
  );
}
