interface HastTextNode {
  type: "text";
  value: string;
}

interface HastElementNode {
  type: "element";
  tagName: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

interface HastRootNode {
  type: "root";
  children?: HastNode[];
}

type HastNode = HastTextNode | HastElementNode | HastRootNode | { type: string; children?: HastNode[] };

function isElementNode(node: unknown): node is HastElementNode {
  return (
    typeof node === "object" &&
    node !== null &&
    "type" in node &&
    (node as { type: unknown }).type === "element" &&
    "tagName" in node &&
    typeof (node as { tagName: unknown }).tagName === "string"
  );
}

function collectText(node: HastNode): string {
  if (node.type === "text" && "value" in node && typeof node.value === "string") {
    return node.value;
  }
  if ("children" in node && Array.isArray(node.children)) {
    return node.children.map(collectText).join("");
  }
  return "";
}

function hasMermaidClass(properties: Record<string, unknown> | undefined): boolean {
  if (!properties) {
    return false;
  }
  const className = properties.className;
  if (Array.isArray(className)) {
    return className.some((cls) => cls === "language-mermaid");
  }
  if (typeof className === "string") {
    return className.split(/\s+/).includes("language-mermaid");
  }
  return false;
}

export function extractMermaidChartFromNode(node: unknown): string | null {
  if (!isElementNode(node) || node.tagName !== "pre") {
    return null;
  }

  const firstChild = node.children?.find((child) => isElementNode(child));
  if (!firstChild || !isElementNode(firstChild) || firstChild.tagName !== "code") {
    return null;
  }

  if (!hasMermaidClass(firstChild.properties)) {
    return null;
  }

  const chart = collectText(firstChild).trim();
  return chart.length > 0 ? chart : null;
}

function visitAndTransform(node: HastNode): void {
  if (!("children" in node) || !Array.isArray(node.children)) {
    return;
  }

  for (let index = 0; index < node.children.length; index += 1) {
    const child = node.children[index];
    if (!child) {
      continue;
    }

    const chart = extractMermaidChartFromNode(child);
    if (chart !== null) {
      node.children[index] = {
        type: "element",
        tagName: "div",
        properties: {
          "data-mermaid-chart": chart,
        },
        children: [],
      };
      continue;
    }

    visitAndTransform(child);
  }
}

export function rehypeMermaidCodeBlocks() {
  return (tree: unknown) => {
    if (typeof tree !== "object" || tree === null) {
      return;
    }
    visitAndTransform(tree as HastNode);
  };
}
