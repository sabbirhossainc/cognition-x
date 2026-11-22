/**
 * The CognitionX mark: two intersecting circles in the brand's primary and
 * secondary colors (theme tokens, so both themes get tuned shades). Used in
 * the sidebar, on the home page and next to AI replies.
 */
const LogoMark = ({ size = 28, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    focusable="false"
    className={`shrink-0 ${className}`}
  >
    <circle cx="12" cy="16" r="8.5" fill="var(--brand-primary)" />
    <circle cx="20" cy="16" r="8.5" fill="var(--brand-secondary)" fillOpacity="0.85" />
  </svg>
);

export default LogoMark;
