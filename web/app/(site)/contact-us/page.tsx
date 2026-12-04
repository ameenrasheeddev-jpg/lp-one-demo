import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import Connect from "@/components/Connect";
import JoinBand from "@/components/JoinBand";
import Icon, { Arrow } from "@/components/Icon";

export const metadata: Metadata = {
  title: "Contact Us | LP One Coworking Space, Calicut",
  description:
    "Call, WhatsApp or email LP One, or visit us at Level 2, Venture Arcade, Mavoor Road, Thondayad, Kozhikode. Front desk open Monday to Saturday, 9 am to 6 pm.",
  alternates: { canonical: "/contact-us/" },
  openGraph: {
    title: "Contact LP One – Coworking Space in Calicut",
    description: "Call, WhatsApp, email or visit LP One at Venture Arcade, Mavoor Road, Kozhikode.",
    url: "/contact-us/",
    images: [{ url: "/assets/img/visit.jpg", alt: "LP One coworking space reception, Calicut" }],
  },
};

const WA = "https://wa.me/919567044401?text=Hi%20LP%20One%2C%20I%27d%20like%20to%20know%20more%20about%20your%20workspaces";

const WAYS = [
  { icon: "ic-phone", title: "Call us", text: "+91 9567 0444 01", note: "Mon – Sat, 9 am – 6 pm", href: "tel:+919567044401", cta: "Call now" },
  { icon: "ic-wa", title: "WhatsApp", text: "+91 9567 0444 01", note: "Quick replies during the day", href: WA, cta: "Start a chat", external: true },
  { icon: "ic-mail", title: "Email", text: "lpone@legacypartners.in", note: "We reply within one working day", href: "mailto:lpone@legacypartners.in", cta: "Write to us" },
  { icon: "ic-calendar", title: "Visit", text: "Free 20-minute tour", note: "See the space before you decide", href: "/booking/?type=tour", cta: "Book a tour" },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "LP One – Coworking Space",
  url: "https://lpone.in/contact-us/",
  telephone: "+91-9567044401",
  email: "lpone@legacypartners.in",
  image: "https://lpone.in/assets/img/visit.jpg",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Level 2, Venture Arcade, Mavoor Road, Thondayad",
    addressLocality: "Kozhikode",
    addressRegion: "Kerala",
    postalCode: "673016",
    addressCountry: "IN",
  },
  openingHoursSpecification: [{
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "09:00",
    closes: "18:00",
  }],
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader active="contact" />
      <main id="main" className="page-inner page-contact">
        <section className="hero page-hero page-hero--compact" aria-label="Contact LP One">
          <div className="hero__media" aria-hidden="true">
            <div className="hero__slide is-active" style={{ backgroundImage: "url('/assets/img/visit.jpg')" }} />
          </div>
          <div className="hero__overlay" aria-hidden="true" />
          <div className="container hero__inner">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <ol>
                <li><a href="/">Home</a></li>
                <li><span aria-current="page">Contact</span></li>
              </ol>
            </nav>
            <h1 className="page-hero__title">
              <span className="page-hero__name">Contact us</span>
              <span className="page-hero__sub">Call, message or drop by. We&apos;re happy to help.</span>
            </h1>
          </div>
        </section>

        <section className="section contact-ways" aria-label="Ways to reach LP One">
          <div className="container">
            <div className="contact-ways__grid">
              {WAYS.map((w, i) => (
                <a key={w.title} className="contact-way" href={w.href} data-reveal="" style={{ "--d": `${i * 80}ms` } as React.CSSProperties}
                  {...(w.external ? { target: "_blank", rel: "noopener" } : {})}>
                  <i><Icon id={w.icon} /></i>
                  <strong>{w.title}</strong>
                  <span className="contact-way__text">{w.text}</span>
                  <span className="contact-way__note">{w.note}</span>
                  <span className="contact-way__cta">{w.cta} <Arrow /></span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="section contact-visit">
          <div className="container">
            <div className="contact-visit__grid">
              <div data-reveal="left">
                <span className="eyebrow">Find us</span>
                <h2>Visit <span className="accent">LP One</span></h2>
                <address className="contact-visit__address">
                  Level 2, Venture Arcade<br />
                  Mavoor Road, above Croma<br />
                  Thondayad, Kozhikode, Kerala 673016
                </address>
                <a className="btn" href="https://maps.app.goo.gl/kbLtNhrsedBianxx5" target="_blank" rel="noopener">Get directions <Arrow /></a>
              </div>
              <ul className="contact-visit__facts" data-reveal="right">
                <li><i><Icon id="ic-clock" /></i><span><strong>Front desk</strong>Monday – Saturday, 9 am – 6 pm. Closed on Sundays.</span></li>
                <li><i><Icon id="ic-calendar" /></i><span><strong>Members</strong>24/7 keycard access for dedicated desk and private office members.</span></li>
                <li><i><Icon id="ic-car" /></i><span><strong>Parking</strong>On-site parking at Venture Arcade.</span></li>
                <li><i><Icon id="ic-pin" /></i><span><strong>Landmark</strong>Venture Arcade on Mavoor Road, Thondayad, in the building with Croma.</span></li>
              </ul>
            </div>
          </div>
        </section>

        <Connect title="Send us a message" eyebrow="Enquiry form" />
        <JoinBand />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
