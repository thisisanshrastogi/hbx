import type { Metadata } from "next";
import { Space_Grotesk, DM_Mono } from "next/font/google";
import "./globals.css";
import RetroBackground from "@/components/RetroBackground";
import { AuthProvider } from "@/context/AuthContext";
import DesktopLayout from "@/components/DesktopLayout";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dmMono = DM_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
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
        className={`${spaceGrotesk.variable} ${dmMono.variable} antialiased h-screen w-screen overflow-hidden flex flex-col`}
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        <RetroBackground />
        <div className="absolute inset-0 scanlines-subtle z-50 pointer-events-none" />
        <AuthProvider>
          <DesktopLayout>
            {children}
          </DesktopLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
