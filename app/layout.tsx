import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import ChromeWrapper from "@/components/ChromeWrapper";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Nasi Lemak Pak Din | Nasi Lemak Number 1 Jakarta - Lobby K-Link Tower",
  description:
    "Nasi Lemak Pak Din - Nasi Lemak Number 1 Jakarta. Cita rasa otentik gurih pandan & sambal bilis khas di L Floor (Lobby) K-Link Tower, Jl. Gatot Subroto Jakarta Selatan. Pesan online via WhatsApp, GoFood & GrabFood!",
  icons: {
    icon: "/assets/img/logo.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#1D2A24] font-sans">
        <ChromeWrapper>{children}</ChromeWrapper>
      </body>
    </html>
  );
}
