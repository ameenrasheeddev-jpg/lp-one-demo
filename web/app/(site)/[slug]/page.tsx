import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import ConferenceBand from "@/components/ConferenceBand";
import Connect from "@/components/Connect";
import JoinBand from "@/components/JoinBand";
import Icon, { Arrow } from "@/components/Icon";
import { BOOKABLE, ORDER, SITE, allWorkspaces, getWorkspace, iconFor, type Workspace } from "@/lib/workspaces";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return ORDER.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getWorkspace((await params).slug);
  if (!p) return {};
  const [main, sub] = p.title.split(" – ");
  return {
    title: `${main} | ${sub || "LP One, Calicut"}`,
    description: p.desc,
    alternates: { canonical: `/${p.slug}/` },
    openGraph: { title: p.title, description: p.desc, url: `/${p.slug}/`, images: [`/assets/video/pages/${p.slug}.jpg`] },
  };
}

const reveal = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function Hero({ p }: { p: Workspace }) {
  const sub = p.title.split(" – ")[1] || "";
  const clips = JSON.stringify([{ src: `/assets/video/pages/${p.slug}.mp4` }]);
  return (
    <section className="hero page-hero" aria-label={`${p.name} at LP One, Calicut`}>
      <div className="hero__media" aria-hidden="true">
        <div className="hero__slide is-active" style={{ backgroundImage: `url('/assets/video/pages/${p.slug}.jpg')` }} />
        <div className="hero__video" id="heroVideo" data-clips={clips}>
          <video muted playsInline preload="none" disablePictureInPicture tabIndex={-1} />
          <video muted playsInline preload="none" disablePictureInPicture tabIndex={-1} />
        </div>
      </div>
      <div className="hero__overlay" aria-hidden="true" />
      <div className="container hero__inner">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li><a href="/#workspaces">Workspaces</a></li>
            <li><span aria-current="page">{p.name}</span></li>
          </ol>
        </nav>
        <h1 className="page-hero__title">
          <span className="page-hero__name">{p.name}</span>
          <span className="page-hero__sub">{sub}</span>
        </h1>
        <p className="hero__lead">{p.short}</p>
        <div className="hero__actions">
          {BOOKABLE.has(p.slug) ? (
            <a className="btn btn--yellow" href={`/booking/?type=${p.slug}`}>
              {p.slug === "conference-rooms" ? "Book by the hour" : "Book now"} <Arrow />
            </a>
          ) : (
            <a className="btn btn--yellow" href={`/booking/?type=tour&space=${p.slug}`}>
              Book a free tour <Arrow />
            </a>
          )}
          <a className="btn btn--ghost" href="#enquire">Enquire now</a>
        </div>
      </div>
      <button className="hero__toggle" type="button" id="heroToggle" aria-label="Pause background video" aria-pressed="false" hidden />
    </section>
  );
}

/* conference room: a highlighted quote right under the banner — it is booked by the hour */
function DayQuote() {
  return (
    <section className="section day-quote">
      <div className="container">
        <figure className="day-quote__box" data-reveal="">
          <Icon id="ic-quote" className="day-quote__mark" />
          <blockquote>
            Book the whole conference room for <strong>₹300 per hour</strong> — any time from 9 am to 6 pm, ready for your meeting, workshop or interviews.
          </blockquote>
          <figcaption>
            <a className="btn btn--yellow" href="/booking/?type=conference-rooms">Book by the hour <Arrow /></a>
            <span>Pick a date, start time and number of hours — we confirm availability.</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Overview({ p }: { p: Workspace }) {
  const benefits = (p.lists[2] || p.lists[0]).items.slice(0, 3);
  return (
    <section className="section welcome" id="overview">
      <div className="container">
        <div className="welcome__grid">
          <div className="welcome__text" data-reveal="left">
            <span className="eyebrow">{p.name} · Calicut</span>
            <h2 className="welcome__title">{p.why.h}</h2>
            <p>{p.why.p}</p>
            <div className="info-card info-card--block">
              <i><Icon id={p.icon} /></i>
              <span><strong>{p.what.h}</strong><span>{p.what.p}</span></span>
            </div>
            <a className="btn" href="#enquire">Check availability <Arrow /></a>
          </div>
          <div className="welcome__media" data-reveal="right">
            <div className="welcome__frame">
              <img src={`/assets/video/cards/${p.slug}.jpg`} alt={`${p.name} at LP One coworking space, Calicut`} width={640} height={480} loading="lazy" decoding="async" />
              <video data-ambient="" data-src={`/assets/video/cards/${p.slug}.mp4`} muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1} />
            </div>
            <div className="welcome__badge">
              <i><Icon id={p.icon} /></i>
              <ul>
                {benefits.map(([t]) => (
                  <li key={t}><Icon id="ic-check" /> {t}</li>
                ))}
              </ul>
            </div>
            <span className="welcome__word" aria-hidden="true">LP ONE</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features({ p }: { p: Workspace }) {
  const list = p.lists[0];
  return (
    <section className="section features-band" id="features">
      <div className="features-band__media" aria-hidden="true">
        <video data-ambient="" data-src="/assets/video/features-bg.mp4" poster="/assets/video/features-bg.jpg" muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} />
      </div>
      <div className="container">
        <div className="section-head section-head--center" data-reveal="">
          <span className="eyebrow eyebrow--light">{list.h}</span>
          <h2>Everything in your <span className="accent">{p.name}</span></h2>
        </div>
        <div className="features">
          {list.items.map(([t, d], i) => (
            <div className="feature" data-reveal="" style={reveal((i % 4) * 60)} key={t}>
              <div className="feature__icon"><Icon id={iconFor(t, d)} /></div>
              <h3>{t}</h3>
              {d ? <p>{d}</p> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function IdealAndBenefits({ p }: { p: Workspace }) {
  const [, ideal, benefits] = p.lists;
  return (
    <section className="section section--alt" id="ideal">
      <div className="container">
        <div className="split">
          <div data-reveal="left">
            <span className="eyebrow">Who it&apos;s for</span>
            <h2 className="split__title">{ideal.h}</h2>
            <ul className="info-cards">
              {ideal.items.map(([t, d]) => (
                <li className="info-card" key={t}>
                  <i><Icon id={iconFor(t, d)} /></i>
                  <span><strong>{t}</strong>{d ? <span>{d}</span> : null}</span>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal="right">
            <span className="eyebrow">Why members stay</span>
            <h2 className="split__title">{benefits.h}</h2>
            <ol className="benefit-list">
              {benefits.items.map(([t, d]) => (
                <li key={t}><strong>{t}</strong>{d ? <span>{d}</span> : null}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function Others({ p }: { p: Workspace }) {
  const rest = allWorkspaces().filter((o) => o.slug !== p.slug);
  return (
    <section className="section workspaces" id="workspaces">
      <div className="container">
        <div className="section-head section-head--center" data-reveal="">
          <span className="eyebrow">Explore more</span>
          <h2>Other workspaces at <span className="accent">LP One</span></h2>
        </div>
        <div className="cards cards--tiles cards--mini">
          {rest.map((o, i) => (
            <article className="card" data-reveal="" style={reveal(i * 60)} key={o.slug}>
              <div className="card__media">
                <img src={`/assets/img/cards/${o.slug}.jpg`} alt={`${o.name} at LP One Calicut`} width={800} height={600} loading="lazy" decoding="async" />
                <video className="card__video" data-ambient="" data-src={`/assets/video/cards/${o.slug}.mp4`} muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1} />
                <span className="card__tag">{o.tag}</span>
              </div>
              <div className="card__body">
                <h3>{o.name}</h3>
                <div className="card__foot"><a className="link-more" href={`/${o.slug}/`}>Learn more <Icon id="ic-arrow" size={16} /></a></div>
              </div>
            </article>
          ))}
        </div>
        <p className="swipe-hint" aria-hidden="true">Swipe to see more <Icon id="ic-arrow" /></p>
      </div>
    </section>
  );
}

export default async function WorkspacePage({ params }: Params) {
  const p = getWorkspace((await params).slug);
  if (!p) notFound();
  const url = `${SITE}/${p.slug}/`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Workspaces", item: SITE + "/#workspaces" },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${p.name} – LP One, Calicut`,
      serviceType: p.name,
      description: p.desc,
      url,
      areaServed: { "@type": "City", name: "Kozhikode" },
      provider: { "@id": SITE + "/#organization" },
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <SiteHeader active="workspaces" current={p.slug} />
      <main id="main" className="page-inner">
        <Hero p={p} />
        {p.slug === "conference-rooms" ? <DayQuote /> : null}
        <Overview p={p} />
        <Features p={p} />
        <IdealAndBenefits p={p} />
        <Others p={p} />
        <ConferenceBand />
        <Connect name={p.name} option={p.option} />
        <JoinBand />
      </main>
    </>
  );
}
