"use client";

/**
 * A script that runs once, during HTML parsing of a full page load. On the
 * client React renders it as inert `text/plain`, which avoids React's
 * "script tag while rendering" warning; `suppressHydrationWarning` accepts
 * the type difference. See the Next guide "preventing flash before hydration".
 */
const InlineScript = ({ html }) => (
  <script
    type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
    suppressHydrationWarning
    dangerouslySetInnerHTML={{ __html: html }}
  />
);

export default InlineScript;
