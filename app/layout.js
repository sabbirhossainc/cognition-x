import AuthProvider from "@/providers/AuthProvider";
import ChatProvider from "@/providers/ChatProvider";
import InlineScript from "@/components/common/InlineScript";
import "@/styles/globals.css";
import localFont from "next/font/local";
import { connectToDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { BRAND, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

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

// Icons come from the file conventions in app/ (icon.svg, favicon.ico,
// apple-icon.png) and the share image from app/opengraph-image.js.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "AI chat",
    "AI assistant",
    "chatbot",
    "Google Gemini",
    "CognitionX",
  ],
  category: "technology",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
  appleWebApp: {
    title: SITE_NAME,
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BRAND.background },
    { media: "(prefers-color-scheme: dark)", color: BRAND.backgroundDark },
  ],
  colorScheme: "light dark",
};

// Runs before first paint (see the Next guide "preventing flash before
// hydration"): applies the stored theme, or the OS preference, and the stored
// desktop sidebar state, so neither flashes. Every storage access may throw.
const shellScript = `(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark"){try{t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){t="light"}}d.setAttribute("data-theme",t);try{if(localStorage.getItem("sidebar")==="collapsed")d.setAttribute("data-sidebar","collapsed")}catch(e){}})()`;

export default async function RootLayout({ children }) {
  await connectToDB();
  // Read from the request cookies, so every page renders per request and the
  // first paint already shows the right user. Only display fields reach the
  // client.
  const sessionUser = await getCurrentUser();
  const user = sessionUser && {
    name: sessionUser.name,
    email: sessionUser.email,
    image: sessionUser.image,
  };

  return (
    // The head script sets data-* attributes the server didn't render.
    <html lang="en" suppressHydrationWarning>
      <head>
        <InlineScript html={shellScript} />
      </head>
      <body className={`font-satoshi antialiased`}>
        <AuthProvider user={user}>
          <ChatProvider>{children}</ChatProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
