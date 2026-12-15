import "katex/dist/katex.min.css";
import { createElement, type ComponentType } from "react";
import * as runtime from "react/jsx-runtime";
import { mdxComponents } from "./mdx-components";

interface MdxModule {
  default: ComponentType<{ components?: Record<string, unknown> }>;
}

function compileMdxComponent(
  code: string,
): ComponentType<{ components?: Record<string, unknown> }> {
  // Velite compiles MDX into a function-body string expecting React JSX runtime as arguments[0].
  // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- trusted build-time Velite MDX output
  const mod = new Function(code)(runtime) as MdxModule;
  return mod.default;
}

export function MdxContent({ code }: { code: string }) {
  return (
    <div className="prose">
      {createElement(compileMdxComponent(code), { components: mdxComponents })}
    </div>
  );
}
