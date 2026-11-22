"use client";

import { Children } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "./CodeBlock";

/**
 * react-markdown 10 no longer tells `code` whether it is inline, so block code
 * is detected from `pre`, which only ever wraps fenced or indented blocks.
 * Raw HTML in the source is not rendered (no rehype-raw), by design.
 */
const components = {
  pre({ children }) {
    const child = Children.toArray(children)[0];
    const className = child?.props?.className || "";
    const language = /language-([\w+#.-]+)/.exec(className)?.[1] || "text";
    const code = String(child?.props?.children ?? "").replace(/\n$/, "");
    return <CodeBlock language={language} code={code} />;
  },
  code({ node, className, children, ...props }) {
    return (
      <code
        className={`rounded-md bg-surface-muted px-1.5 py-0.5 text-[0.875em] font-medium ${
          className || ""
        }`}
        {...props}
      >
        {children}
      </code>
    );
  },
  a({ node, children, ...props }) {
    return (
      <a {...props} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  },
  table({ node, children, ...props }) {
    return (
      <div className="my-4 overflow-x-auto">
        <table {...props} className="my-0">
          {children}
        </table>
      </div>
    );
  },
};

const Markdown = ({ children }) => (
  <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
    {children}
  </ReactMarkdown>
);

export default Markdown;
