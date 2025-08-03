import ChatProvider from "@/providers/ChatProvider";
import "./globals.css";
import localFont from "next/font/local";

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
  title: "CognitionX | Assignment 8",
  description: "Generate anything with ai",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`font-satoshi antialiased`}>
        <ChatProvider>{children}</ChatProvider>
      </body>
    </html>
  );
}
