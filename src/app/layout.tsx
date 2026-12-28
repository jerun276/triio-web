import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans, Poppins } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://thriio.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Thriio — Right Parts. Smarter Connections.",
    template: "%s | Thriio",
  },
  description:
    "Buy and sell genuine OEM and verified aftermarket automotive parts with confidence. Fast, secure, and compatible across vehicles and garages.",
  openGraph: {
    type: "website",
    siteName: "Thriio",
    title: "Thriio — Right Parts. Smarter Connections.",
    description:
      "Verified automotive parts marketplace connecting vehicle owners, mechanics, and trusted garages.",
    images: [{ url: "/hero-car.jpg", width: 1200, height: 630, alt: "Thriio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Thriio — Right Parts. Smarter Connections.",
    description:
      "Verified automotive parts marketplace connecting vehicle owners, mechanics, and trusted garages.",
    images: ["/hero-car.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${dmSans.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} ${poppins.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full bg-[#F8FAFC] text-[#022457] antialiased">
        {children}
      </body>
    </html>
  );
}
