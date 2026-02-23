import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import RetroBackground from "@/components/RetroBackground";
import { AuthProvider } from "@/context/AuthContext";
import DesktopLayout from "@/components/DesktopLayout";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "How I Built X",
  description: "Podcast like interviews of people in college who have made cool projects.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${inter.variable} antialiased font-sans h-screen w-screen overflow-hidden flex flex-col`}
      >
        <RetroBackground />
        <div className="absolute inset-0 scanlines z-50 pointer-events-none" />
        <AuthProvider>
          <DesktopLayout>
            {children}
          </DesktopLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
