import ChatProvider from "@/providers/ChatProvider";
import InlineScript from "@/components/common/InlineScript";
import "@/styles/globals.css";
import localFont from "next/font/local";
import { connectToDB } from "@/lib/db";

const satoshi = localFont({
  src: [
    {
      path: "./fonts/Satoshi-Light.woff",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/Satoshi-Regular.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Satoshi-Medium.woff",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/Satoshi-Bold.woff",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/Satoshi-Black.woff",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-satoshi",
});

export const metadata = {
  title: "CognitionX",
  description: "Generate anything with ai",
};

// Runs before first paint (see the Next guide "preventing flash before
// hydration"): applies the stored theme, or the OS preference, and the stored
// desktop sidebar state, so neither flashes. Every storage access may throw.
const shellScript = `(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark"){try{t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){t="light"}}d.setAttribute("data-theme",t);try{if(localStorage.getItem("sidebar")==="collapsed")d.setAttribute("data-sidebar","collapsed")}catch(e){}})()`;

export default async function RootLayout({ children }) {
  await connectToDB();

  return (
    // The head script sets data-* attributes the server didn't render.
    <html lang="en" suppressHydrationWarning>
      <head>
        <InlineScript html={shellScript} />
      </head>
      <body className={`font-satoshi antialiased`}>
        <ChatProvider>{children}</ChatProvider>
      </body>
    </html>
  );
}
