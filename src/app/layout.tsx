import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import SiteShell from "@/components/layout/SiteShell";
import "./globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });

export const metadata: Metadata = {
  title: "Artisan Wood | فن النجارة",
  description: "تصاميم خشبية عصرية بجودة عالية",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body>
        <LanguageProvider>
          <SiteShell>{children}</SiteShell>
        </LanguageProvider>
      </body>
    </html>
  );
}