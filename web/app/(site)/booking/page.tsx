import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import BookingSections from "@/components/BookingSections";
import ConferenceBand from "@/components/ConferenceBand";
import BookingScript from "@/components/BookingScript";

export const metadata: Metadata = {
  title: "Book a Day Pass, Conference Room or Free Tour | LP One, Calicut",
  description:
    "Book a coworking Day Pass, the Conference Room for a day or a free tour of LP One coworking space in Calicut. Pick a date, add your details and send your request.",
  alternates: { canonical: "/booking/" },
  robots: { index: false, follow: true },
};

export default function BookingPage() {
  return (
    <>
      <SiteHeader active="none" />
      <main id="main" className="page-inner page-booking">
        <BookingSections />
        <ConferenceBand />
      </main>
      <BookingScript />
    </>
  );
}
