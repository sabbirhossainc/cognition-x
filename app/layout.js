import ChatProvider from "@/providers/ChatProvider";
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
  title: "CognitionX | Assignment 8",
  description: "Generate anything with ai",
};

export default async function RootLayout({ children }) {
  await connectToDB();

  return (
    <html lang="en">
      <body className={`font-satoshi antialiased`}>
        <ChatProvider>{children}</ChatProvider>
      </body>
    </html>
  );
}
