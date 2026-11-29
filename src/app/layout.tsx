import type { Metadata } from "next";
import { Newsreader, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { RevealObserver } from "@/components/motion";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const siteDescription =
  "GeoTerra Press offers ebooks on GIS, geospatial workflows, and practical learning guides for professionals and curious minds alike.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    // The home page's title: brand plus what it sells, which is what people search for.
    default: "GeoTerra Press | Practical GIS and Geospatial Ebooks",
    template: "%s — GeoTerra Press",
  },
  description: siteDescription,
  openGraph: {
    type: "website",
    siteName: "GeoTerra Press",
    title: "GeoTerra Press | Practical GIS and Geospatial Ebooks",
    description: siteDescription,
    url: siteUrl,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "GeoTerra Press | Practical GIS and Geospatial Ebooks",
    description: siteDescription,
  },
  verification: {
    // Google Search Console — HTML tag ownership verification. Not a
    // secret; this value is meant to be publicly visible in page source.
    google: process.env.GOOGLE_SITE_VERIFICATION ?? "KcHLo8slePw3Eo7nBj6FfYaUI5ne1WvbUrO9UwzoYXE",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "GeoTerra Press",
  url: siteUrl,
  description: siteDescription,
  logo: `${siteUrl}/logo.png`,
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "GeoTerra Press",
  url: siteUrl,
  inLanguage: "en",
  publisher: { "@type": "Organization", name: "GeoTerra Press", url: siteUrl },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${hanken.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <CartProvider>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <WhatsAppFloat />
          <RevealObserver />
        </CartProvider>
      </body>
    </html>
  );
}
