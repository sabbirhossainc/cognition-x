// Generates the app icons from the CognitionX mark: two intersecting circles,
// primary on the left, secondary (85% opacity) on the right. No dependencies.
//
//   node scripts/generate-icons.mjs
//
// Rerun after changing the brand colors (keep them in sync with lib/site.js
// and --brand-* in styles/globals.css). Writes:
//   app/icon.svg        browser tab icon (adapts to dark browser UI)
//   app/favicon.ico     16/32/48px fallback for older browsers and /favicon.ico
//   app/apple-icon.png  180px home-screen icon (opaque, as iOS requires)
//   public/icon-192.png, public/icon-512.png  web app manifest icons

import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const BRAND = {
  primary: "#0b8f63",
  secondary: "#6366f1",
  primaryDark: "#2fd3a0",
  secondaryDark: "#818cf8",
};
const SECONDARY_OPACITY = 0.85;

// Geometry in a 32x32 box, the same as components/common/LogoMark.jsx.
const CIRCLES = [
  { cx: 12, cy: 16, r: 8.5 },
  { cx: 20, cy: 16, r: 8.5 },
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <style>
    .p { fill: ${BRAND.primary} }
    .s { fill: ${BRAND.secondary} }
    @media (prefers-color-scheme: dark) {
      .p { fill: ${BRAND.primaryDark} }
      .s { fill: ${BRAND.secondaryDark} }
    }
  </style>
  <circle class="p" cx="12" cy="16" r="8.5"/>
  <circle class="s" cx="20" cy="16" r="8.5" fill-opacity="${SECONDARY_OPACITY}"/>
</svg>
`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/**
 * Renders the mark into an RGBA buffer. `scale` enlarges the mark around the
 * center (the 32-unit box already has margin); `background` makes it opaque.
 */
function render(size, { scale = 1, background = null } = {}) {
  const SS = 4; // 4x4 supersampling for anti-aliasing
  const [pr, pg, pb] = hex(BRAND.primary);
  const [sr, sg, sb] = hex(BRAND.secondary);
  const bg = background ? hex(background) : null;
  const out = Buffer.alloc(size * size * 4);
  const unit = size / 32;

  const inside = ({ cx, cy, r }, x, y) => {
    const dx = (x - 16) / scale + 16 - cx;
    const dy = (y - 16) / scale + 16 - cy;
    return dx * dx + dy * dy <= r * r;
  };

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let R = 0, G = 0, B = 0, A = 0; // premultiplied sums
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = (px + (sx + 0.5) / SS) / unit;
          const y = (py + (sy + 0.5) / SS) / unit;
          let r = 0, g = 0, b = 0, a = 0;
          if (bg) [r, g, b, a] = [...bg, 1];
          if (inside(CIRCLES[0], x, y)) [r, g, b, a] = [pr, pg, pb, 1];
          if (inside(CIRCLES[1], x, y)) {
            const o = SECONDARY_OPACITY;
            r = sr * o + r * a * (1 - o);
            g = sg * o + g * a * (1 - o);
            b = sb * o + b * a * (1 - o);
            a = o + a * (1 - o);
            if (a > 0) [r, g, b] = [r / a, g / a, b / a];
          }
          R += r * a; G += g * a; B += b * a; A += a;
        }
      }
      const n = SS * SS;
      const alpha = A / n;
      const i = (py * size + px) * 4;
      out[i] = alpha ? Math.round((R / A) * 255) : 0;
      out[i + 1] = alpha ? Math.round((G / A) * 255) : 0;
      out[i + 2] = alpha ? Math.round((B / A) * 255) : 0;
      out[i + 3] = Math.round(alpha * 255);
    }
  }
  return out;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function png(size, options) {
  const rgba = render(size, options);
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    rows[y * (size * 4 + 1)] = 0; // filter: none
    rgba.copy(rows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** An .ico holding PNG-encoded images (supported by all current browsers). */
function ico(sizes) {
  const images = sizes.map((s) => png(s, { scale: 1.15 }));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map((img, i) => {
    const e = Buffer.alloc(16);
    e[0] = sizes[i] % 256;
    e[1] = sizes[i] % 256;
    e.writeUInt16LE(1, 4); // planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(img.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += img.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images]);
}

const write = (rel, data) => {
  const path = join(root, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
  console.log(`wrote ${rel} (${data.length} bytes)`);
};

write("app/icon.svg", svg);
write("app/favicon.ico", ico([16, 32, 48]));
write("app/apple-icon.png", png(180, { scale: 1.05, background: "#ffffff" }));
write("public/icon-192.png", png(192, { scale: 1.15 }));
write("public/icon-512.png", png(512, { scale: 1.15 }));
