import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast-provider";
import "./globals.css";

const themeInitScript = `(() => {
  try {
    const stored = localStorage.getItem('niyora-theme');
    const theme =
      !stored || stored === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : stored;
    document.documentElement.setAttribute('data-theme', theme);
  } catch (error) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();`;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Niyora AI",
  description:
    "Your intelligent document workspace. Simplify complex information, discover insights and get answers with AI.",
  applicationName: "Niyora AI",
  keywords: [
    "Niyora AI",
    "AI document intelligence",
    "document analysis",
    "summarization",
  ],
};

export const viewport: Viewport = {
  themeColor: "#6D4AFF",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--color-page)] text-[var(--color-text)]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
