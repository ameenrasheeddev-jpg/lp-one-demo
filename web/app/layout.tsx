import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/workspaces";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "LP One – Coworking Space in Calicut | Flexi Desk, Private Office & Virtual Office",
  description:
    "LP One is a premium coworking space in Calicut offering Flexi Desks, Dedicated Desks, Private Offices, Remote Desks, Virtual Offices and Conference Rooms at Venture Arcade, Mavoor Road, Kozhikode. Book a free tour today.",
  icons: { icon: "/favicon.ico", apple: "/assets/img/lpone-logo-dark.png" },
  openGraph: { type: "website", locale: "en_US", siteName: "LP One" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#071026",
};

// if JS is unavailable, never leave content hidden behind scroll-reveal
const NOSCRIPT_CSS = `[data-reveal]{opacity:1!important;transform:none!important}
.hero__kicker,.hero__lead,.hero__actions{opacity:1!important;animation:none!important}
.hero__title .word>span,.hero__rotator{transform:none!important;opacity:1!important;animation:none!important}
.hero__slide{opacity:0}.hero__slide:first-child{opacity:1}`;

const ORG_LD = {
  "@context": "https://schema.org",
  "@type": "CoworkingSpace",
  "@id": SITE + "/#organization",
  name: "LP One",
  alternateName: "LPOne Coworking",
  slogan: "Beyond Co-working",
  description: "Premium coworking space in Calicut offering flexi desks, dedicated desks, private offices, remote desks, virtual offices and conference rooms.",
  url: SITE + "/",
  logo: SITE + "/assets/img/lpone-logo.png",
  image: SITE + "/assets/img/hero-1.jpg",
  telephone: "+91-9567-044401",
  email: "lpone@legacypartners.in",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Level 2, Venture Arcade, Mavoor Road, above Croma, Thondayad",
    addressLocality: "Kozhikode",
    addressRegion: "Kerala",
    postalCode: "673016",
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: 11.2876, longitude: 75.8774 },
  areaServed: "Kozhikode, Kerala",
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "18:00" },
  ],
  sameAs: ["https://www.facebook.com/profile.php?id=61571748311758", "https://www.instagram.com/lp_one_coworking/"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} />
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_LD) }} />
      </head>
      <body className="has-hero">
        {children}
      </body>
    </html>
  );
}
