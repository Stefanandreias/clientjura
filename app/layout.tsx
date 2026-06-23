// app/layout.tsx
import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "react-phone-number-input/style.css";
import { Providers } from "./providers";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Juravia – Rechtsanwalt in Österreich finden",
  description:
    "Geprüfte Rechtsanwälte in Österreich finden und vergleichen. Echte Bewertungen, transparente Honorare und Online-Terminbuchung – Juravia.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-AT" className={`light ${inter.variable} ${geistMono.variable}`}>
      {/* inter.className forțează aplicarea Inter peste tot */}
      <body className={`${inter.className} bg-white text-text-primary antialiased`}>
        <Providers>{children}</Providers>
        <Toaster position="top-right" />
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      </body>
    </html>
  );
}
