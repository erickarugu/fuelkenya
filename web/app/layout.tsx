import SiteChrome from "@/components/SiteChrome";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"]
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["500", "600", "700"]
});

export const metadata: Metadata = {
  metadataBase: new URL("https://fuelkenya.com"),
  title: {
    default: `Petrol Price in Kenya Today ${new Date().getFullYear()} | EPRA Fuel Prices Per Litre`,
    template: "%s | FuelKenya"
  },
  description:
    "Official EPRA maximum pump prices for Super Petrol, Diesel and Kerosene in every Kenyan town, with monthly reviews and price history since 2010. Updated on the 14th.",
  keywords: [
    "EPRA fuel prices Kenya",
    "petrol prices Kenya today",
    "diesel prices Kenya",
    "kerosene prices Kenya",
    `fuel prices Kenya ${new Date().getFullYear()}`,
    `new EPRA fuel prices Kenya ${new Date().getFullYear()}`,
    "EPRA maximum pump prices",
    "Kenya fuel tracker",
    "super petrol price Kenya",
    "Kenya petrol price per litre",
    "EPRA price update",
    "Energy Petroleum Regulatory Authority Kenya",
    "Kenya pump prices",
    "fuel cost Kenya",
    "petrol price Nairobi",
    "diesel price Nairobi",
    "fuel prices Kenya tomorrow",
    "next fuel prices Kenya",
    "Shell fuel prices Kenya",
    "Total fuel prices Kenya",
    "Rubis fuel prices Kenya",
    "Vivo fuel prices Kenya",
    "EPRA fuel prices today Kenya",
    "EPRA fuel price review",
    "Kenya fuel price history",
    "Kenya fuel prices dataset"
  ],
  authors: [{ name: "FuelKenya", url: "https://fuelkenya.com" }],
  creator: "FuelKenya",
  publisher: "FuelKenya",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "https://fuelkenya.com",
    siteName: "FuelKenya",
    title: "FuelKenya | Live EPRA Fuel Prices in Kenya",
    description:
      "Track official EPRA maximum pump prices for Super Petrol, Diesel, and Kerosene across every town in Kenya.",
    images: [
      {
        url: "https://fuelkenya.com/opengraph-image",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "FuelKenya | EPRA Fuel Price Tracker Kenya"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "FuelKenya | Live EPRA Fuel Prices in Kenya",
    description:
      "Track official EPRA maximum pump prices for Super Petrol, Diesel, and Kerosene across every town in Kenya.",
    images: ["https://fuelkenya.com/opengraph-image"]
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      {
        url: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        url: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png"
      }
    ],
    apple: "/apple-touch-icon.png",
    shortcut: "/favicon.ico"
  },
  manifest: "/site.webmanifest"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Set dark/light class before first paint to avoid flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('fk-theme');if(t==='dark'){document.documentElement.classList.add('dark')}else if(t==='system'){document.documentElement.classList.toggle('dark',window.matchMedia('(prefers-color-scheme:dark)').matches)}else{document.documentElement.classList.remove('dark')}}catch(e){}`
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased`}
      >
        <SiteChrome>{children}</SiteChrome>
        <Script
          defer
          data-site-id="31d533da77de"
          src="https://silo.hubpane.com/monitor.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
