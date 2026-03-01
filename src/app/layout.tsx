import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import RetroBackground from "@/components/RetroBackground";
import { AuthProvider } from "@/context/AuthContext";
import DesktopLayout from "@/components/DesktopLayout";
import BootSequence from "@/components/BootSequence";

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "HBX Terminal — How I Built X",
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
        className={`${ibmPlexMono.variable} antialiased font-mono h-screen w-screen overflow-hidden flex flex-col crt-flicker`}
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        <BootSequence>
          <RetroBackground />
          <div className="absolute inset-0 scanlines z-50 pointer-events-none" />
          <AuthProvider>
            <DesktopLayout>
              {children}
            </DesktopLayout>
          </AuthProvider>
        </BootSequence>
      </body>
    </html>
  );
}
