"use client";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import CopyButton from "@/components/common/CopyButton";
import { useTheme } from "@/hooks/useTheme";

const codeFont =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

/** A fenced code block: language label, copy button, theme-matched highlighting. */
const CodeBlock = ({ language, code }) => {
  const { theme } = useTheme();

  return (
    <div className="not-prose my-4 overflow-hidden rounded-xl border border-border bg-code">
      <div className="flex h-9 items-center justify-between border-b border-border px-3">
        <span className="font-mono text-xs text-fg-muted">{language}</span>
        <CopyButton text={code} label="Copy code" showLabel />
      </div>
      <SyntaxHighlighter
        language={language}
        style={theme === "dark" ? oneDark : oneLight}
        PreTag="div"
        customStyle={{
          margin: 0,
          padding: "0.875rem 1rem",
          background: "transparent",
          overflowX: "auto",
          fontSize: "0.8125rem",
          lineHeight: 1.6,
        }}
        codeTagProps={{
          style: { background: "transparent", fontFamily: codeFont },
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

export default CodeBlock;
