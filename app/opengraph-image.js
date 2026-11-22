import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND, SITE_NAME } from "@/lib/site";

// The link-preview image for social sites and chat apps (also used by
// X/Twitter, which falls back to og:image).
export const alt = "CognitionX — AI chat assistant";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const satoshiBold = readFile(join(process.cwd(), "app/fonts/Satoshi-Bold.woff"));
const satoshiRegular = readFile(
  join(process.cwd(), "app/fonts/Satoshi-Regular.woff")
);

const circle = (left, color, opacity = 1) => ({
  position: "absolute",
  left,
  top: 0,
  width: 136,
  height: 136,
  borderRadius: 9999,
  background: color,
  opacity,
});

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: BRAND.backgroundDark,
          color: "#ececf1",
          fontFamily: "Satoshi",
        }}
      >
        {/* Same proportions as LogoMark: radius 8.5, centers 8 apart (of 32). */}
        <div style={{ position: "relative", display: "flex", width: 200, height: 136 }}>
          <div style={circle(0, BRAND.primaryDark)} />
          <div style={circle(64, BRAND.secondaryDark, 0.85)} />
        </div>
        <div style={{ marginTop: 48, fontSize: 88, fontWeight: 700, letterSpacing: -2 }}>
          {SITE_NAME}
        </div>
        <div style={{ marginTop: 12, fontSize: 36, color: "#a1a1aa" }}>
          Your AI chat assistant, powered by Google Gemini
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Satoshi", data: await satoshiBold, weight: 700, style: "normal" },
        { name: "Satoshi", data: await satoshiRegular, weight: 400, style: "normal" },
      ],
    }
  );
}
