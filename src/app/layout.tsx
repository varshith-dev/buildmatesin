import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      "https://buildmates.in"
  ),
  title: "BUILDMATES — Community for Hardware, IoT, 3D Printing & VLSI Builders",
  description:
    "A builder community for people working across IoT, Arduino, Raspberry Pi, 3D printing, VLSI, electrical, and mechanical engineering.",
  openGraph: {
    type: "website",
    siteName: "BUILDMATES",
    title: "BUILDMATES — Community for Hardware, IoT, 3D Printing & VLSI Builders",
    description:
      "A builder community for people working across IoT, Arduino, Raspberry Pi, 3D printing, VLSI, electrical, and mechanical engineering.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BUILDMATES — Community for Hardware, IoT, 3D Printing & VLSI Builders",
    description:
      "A builder community for people working across IoT, Arduino, Raspberry Pi, 3D printing, VLSI, electrical, and mechanical engineering.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} h-full antialiased scroll-smooth`}
    >
      <body
        className={`${plusJakartaSans.className} min-h-full flex flex-col bg-white text-[#102018] selection:bg-[#0F7B4F] selection:text-white`}
      >
        {children}
      </body>
    </html>
  );
}
