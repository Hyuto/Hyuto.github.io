import { describe, expect, it } from "vitest";
import { remarkNotebookOutput, type MdastNode } from "./remark-notebook-output";

const python: MdastNode = { type: "code", lang: "python", value: "df.head()" };
const output = (value: string): MdastNode => ({ type: "code", lang: "output", value });
const table: MdastNode = { type: "table" };
const prose: MdastNode = { type: "paragraph", children: [{ type: "text", value: "Hello" }] };
const image = (url: string): MdastNode => ({
  type: "paragraph",
  children: [{ type: "image", url }],
});

function transform(...children: MdastNode[]): MdastNode[] {
  const tree: MdastNode = { type: "root", children };
  remarkNotebookOutput()(tree);
  return tree.children ?? [];
}

describe("remarkNotebookOutput", () => {
  it("wraps output fences and keeps their text unchanged", () => {
    const text = "Epoch 1/2\n    indented\n\n<class 'x'> {a}";
    const [input, group] = transform(python, output(text));

    expect(input).toBe(python);
    expect(group?.name).toBe("NotebookOutput");
    expect(group?.children?.[0]?.name).toBe("OutputText");
    expect(group?.children?.[0]?.attributes?.[0]?.value).toBe(text);
  });

  it("groups consecutive results of one cell", () => {
    const plot = image("/static/gender_output_14_0-04f46f.png");
    const nodes = transform(python, table, output("85 rows"), plot, prose, python);

    expect(nodes.map((node) => node.name ?? node.type)).toEqual([
      "code",
      "NotebookOutput",
      "paragraph",
      "code",
    ]);
    expect(nodes[1]?.children).toHaveLength(3);
  });

  it("leaves tables and images alone when they do not follow a cell", () => {
    const nodes = [prose, table, image("/static/output_1_0.png")];
    expect(transform(...nodes)).toEqual(nodes);
  });

  it("leaves illustrations that are not notebook plots alone", () => {
    const nodes = [python, image("/static/diagram.png")];
    expect(transform(...nodes)).toEqual(nodes);
  });
});
