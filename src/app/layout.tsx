import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Niyora",
  description:
    "Your intelligent document workspace. Simplify complex information, discover insights and get answers with AI.",
  applicationName: "Niyora",
  keywords: [
    "Niyora",
    "AI document intelligence",
    "document analysis",
    "summarization",
  ],
};

export const viewport: Viewport = {
  themeColor: "#6D4AFF",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAFAFC] text-[#19152B]">
        {children}
      </body>
    </html>
  );
}
