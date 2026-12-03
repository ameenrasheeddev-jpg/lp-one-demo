import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import HomeSections from "@/components/HomeSections";
import ConferenceBand from "@/components/ConferenceBand";
import Connect from "@/components/Connect";
import JoinBand from "@/components/JoinBand";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "LP One – Coworking Space in Calicut | Beyond Co-working",
    description: "Premium coworking in Calicut: Flexi Desks, Dedicated Desks, Private Offices, Virtual Offices & Conference Rooms at Venture Arcade, Mavoor Road.",
    url: "/",
    images: [{ url: "/assets/img/hero-1.jpg", alt: "LP One coworking space in Calicut" }],
  },
};

export default function Home() {
  return (
    <>
      <SiteHeader active="home" />
      <main id="main">
        <HomeSections />
        <ConferenceBand />
        <Connect />
        <JoinBand />
      </main>
    </>
  );
}
