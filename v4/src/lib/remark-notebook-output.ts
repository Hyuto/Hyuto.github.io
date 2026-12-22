interface MdxJsxAttribute {
  type?: string;
  name?: string;
  value?: unknown;
}

export interface MdastNode {
  type?: string;
  name?: string | null;
  lang?: string | null;
  value?: string;
  url?: string;
  attributes?: MdxJsxAttribute[];
  children?: MdastNode[];
}

const OUTPUT_COMPONENTS = new Set(["PieChart", "BarChart", "TabbedImages"]);

function isInputCell(node: MdastNode | undefined): boolean {
  return node?.type === "code" && node.lang === "python";
}

function isTextOutput(node: MdastNode): boolean {
  return node.type === "code" && node.lang === "output";
}

/** Notebook exports name plots `output_<cell>_<index>.png`, optionally with a prefix. */
function isOutputImage(node: MdastNode): boolean {
  if (node.type !== "paragraph" || !node.children) return false;
  const content = node.children.filter(
    (child) => !(child.type === "text" && (child.value ?? "").trim() === ""),
  );
  return (
    content.length > 0 &&
    content.every((child) => child.type === "image" && /output_\d+/.test(child.url ?? ""))
  );
}

function isRichOutput(node: MdastNode): boolean {
  return (
    node.type === "table" ||
    isOutputImage(node) ||
    (node.type === "mdxJsxFlowElement" && OUTPUT_COMPONENTS.has(node.name ?? ""))
  );
}

/** The text travels as an attribute because mdast text nodes lose their leading indentation. */
function toOutputText(node: MdastNode): MdastNode {
  return {
    type: "mdxJsxFlowElement",
    name: "OutputText",
    attributes: [{ type: "mdxJsxAttribute", name: "text", value: node.value ?? "" }],
    children: [],
  };
}

/**
 * Groups notebook cell results into `<NotebookOutput>`: every ` ```output ` fence, plus the tables,
 * plots, and charts that directly follow a Python cell or another result. Must run after
 * `remarkTabbedImages`, which creates the `TabbedImages` nodes.
 */
export function remarkNotebookOutput() {
  return (tree: MdastNode): void => {
    const result: MdastNode[] = [];
    let group: MdastNode | null = null;

    for (const node of tree.children ?? []) {
      const isText = isTextOutput(node);
      const belongsToCell = group !== null || isInputCell(result.at(-1));

      if (!isText && !(belongsToCell && isRichOutput(node))) {
        group = null;
        result.push(node);
        continue;
      }

      if (!group) {
        group = { type: "mdxJsxFlowElement", name: "NotebookOutput", attributes: [], children: [] };
        result.push(group);
      }
      group.children?.push(isText ? toOutputText(node) : node);
    }

    tree.children = result;
  };
}
