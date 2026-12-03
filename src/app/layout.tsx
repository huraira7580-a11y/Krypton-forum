import type { Metadata } from "next";
import {
  Space_Grotesk,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { AmbientCanvas } from "@/components/motion/AmbientCanvas";
import { ToastProvider } from "@/components/ToastProvider";
import { LiveDataProvider } from "@/components/LiveDataProvider";
import { AuthProvider } from "@/context/AuthContext";
import { BroadcastBanner } from "@/components/BroadcastBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.networkName} — Survival, Lifesteal, BedWars & SkyWars (${siteConfig.serverIp})`,
    template: `%s — ${siteConfig.networkName}`,
  },
  description: `Play Survival, Lifesteal, BedWars, and SkyWars on Krypton Network (${siteConfig.serverIp}) — ${siteConfig.supportedVersions} compatibility and an active ${siteConfig.subscriberCountShort} creator community led by ${siteConfig.creatorName}.`,
  icons: {
    icon: "/logo-transparent.png",
    shortcut: "/logo-transparent.png",
    apple: "/logo-transparent.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#05070D] text-[#F5F7FA] antialiased">
        <ToastProvider>
          <AuthProvider>
            <LiveDataProvider>
              <AmbientCanvas />
              <div className="relative flex min-h-screen flex-col">
                <BroadcastBanner />
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </LiveDataProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
