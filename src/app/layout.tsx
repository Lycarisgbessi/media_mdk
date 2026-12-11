import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.mdkguinee.info"),
  title: {
    default: "MDK Guinée — L'info qui nous rapproche",
    template: "%s | MDK Guinée",
  },
  description:
    "Plateforme d'information généraliste : articles, podcasts (FM) et reportages vidéo (TV). Actualités, économie, culture, sport, société.",
  keywords: ["actualités", "média", "podcasts", "radio", "TV", "reportages", "information"],
  manifest: "/manifest.json",
  applicationName: "MDK Guinée",
  appleWebApp: {
    capable: true,
    title: "MDK Guinée",
    statusBarStyle: "black-translucent",
  },
  // Aperçu de partage (WhatsApp, Facebook, X, Telegram…) de la page d'accueil.
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://www.mdkguinee.info",
    siteName: "MDK Guinée",
    title: "MDK Guinée — L'info qui nous rapproche",
    description:
      "Toute l'actualité en articles, podcasts (FM) et reportages vidéo (TV). Actualités, économie, culture, sport, société.",
    images: [{ url: "/og-default.png", width: 1200, height: 630, alt: "MDK Guinée" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MDK Guinée — L'info qui nous rapproche",
    description: "Toute l'actualité en articles, podcasts (FM) et reportages vidéo (TV).",
    images: ["/og-default.png"],
  },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-64.png", sizes: "64x64", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0A0A0A" },
    { media: "(prefers-color-scheme: dark)", color: "#0C0C0C" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
