import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { siteContent } from "@/content/site";
import { NetworkBackground } from "@/components/decor/NetworkBackground";
import { ScrollReveal } from "@/components/ScrollReveal";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-family",
  display: "swap",
});

export const metadata: Metadata = {
  ...siteContent.metadata,
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  openGraph: {
    ...siteContent.metadata,
    type: "website",
    locale: siteContent.ui.locale,
  },
  twitter: {
    ...siteContent.metadata,
    card: "summary_large_image",
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="es" className={`${inter.variable} ${jetBrainsMono.variable}`}>
      <body className="bg-background font-sans text-foreground antialiased">
        <NetworkBackground />
        {children}
        <ScrollReveal />
      </body>
    </html>
  );
}
