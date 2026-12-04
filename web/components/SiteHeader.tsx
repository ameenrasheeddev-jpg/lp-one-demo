// Ported from the static site (rebuild/). Markup classes match app/globals.css.
export default function SiteHeader({ active = "home", current }: { active?: "home" | "workspaces" | "contact" | "none"; current?: string }) {
  return (
    <>
      {/* ============ TOP BAR ============ */}
      <div className="topbar">
        <div className="container">
          <div className="topbar__group topbar__group--info">
            <a href="tel:+919567044401"><svg aria-hidden="true"><use href="#ic-phone" /></svg> +91 9567 0444 01</a>
            <a href="mailto:lpone@legacypartners.in"><svg aria-hidden="true"><use href="#ic-mail" /></svg> lpone@legacypartners.in</a>
            <span><svg aria-hidden="true"><use href="#ic-pin" /></svg> Venture Arcade, Thondayad, Mavoor Road, Calicut</span>
          </div>
          <div className="topbar__socials">
            <a href="https://www.facebook.com/profile.php?id=61571748311758" target="_blank" rel="noopener" aria-label="LP One on Facebook"><svg aria-hidden="true"><use href="#ic-fb" /></svg></a>
            <a href="https://www.instagram.com/lp_one_coworking/" target="_blank" rel="noopener" aria-label="LP One on Instagram"><svg aria-hidden="true"><use href="#ic-ig" /></svg></a>
            <a href="https://wa.me/919567044401" target="_blank" rel="noopener" aria-label="Chat with LP One on WhatsApp"><svg aria-hidden="true"><use href="#ic-wa" /></svg></a>
          </div>
        </div>
      </div>

      {/* ============ HEADER ============ */}
      <header className="site-header" id="siteHeader">
        <div className="container">
          <a className="brand" href="/" aria-label="LP One – Beyond Co-working, home">
            <img className="brand__dark" src="/assets/img/lpone-logo-dark.png" alt="LP One – Beyond Co-working logo" width="128" height="66" />
            <img className="brand__light" src="/assets/img/lpone-logo.png" alt="" width="128" height="66" aria-hidden="true" />
          </a>

          <nav className="nav" id="mainNav" aria-label="Main">
            <ul className="nav__list">
              <li><a className={"nav__link" + (active === "home" ? " is-active" : "")} href="/">Home</a></li>

              <li className="nav__item has-drop">
                <a className={"nav__link" + (active === "workspaces" ? " is-active" : "")} href="/#workspaces" aria-expanded="false" aria-haspopup="true">
                  Workspaces <svg className="caret" aria-hidden="true"><use href="#ic-chev" /></svg>
                </a>
                <div className="dropdown">
                  <a href="/virtual-offices/" aria-current={current === "virtual-offices" ? "page" : undefined}><span className="dot"><svg aria-hidden="true"><use href="#ic-globe" /></svg></span> Virtual Offices</a>
                  <a href="/day-pass/" aria-current={current === "day-pass" ? "page" : undefined}><span className="dot"><svg aria-hidden="true"><use href="#ic-clock" /></svg></span> Day Pass</a>
                  <a href="/dedicated-desk/" aria-current={current === "dedicated-desk" ? "page" : undefined}><span className="dot"><svg aria-hidden="true"><use href="#ic-desk" /></svg></span> Dedicated Desk</a>
                  <a href="/flexi-desk/" aria-current={current === "flexi-desk" ? "page" : undefined}><span className="dot"><svg aria-hidden="true"><use href="#ic-laptop" /></svg></span> Flexi Desk</a>
                  <a href="/private-offices/" aria-current={current === "private-offices" ? "page" : undefined}><span className="dot"><svg aria-hidden="true"><use href="#ic-office" /></svg></span> Private Offices</a>
                  <a href="/remote-desk/" aria-current={current === "remote-desk" ? "page" : undefined}><span className="dot"><svg aria-hidden="true"><use href="#ic-handshake" /></svg></span> Remote Desk</a>
                  <a href="/conference-rooms/" aria-current={current === "conference-rooms" ? "page" : undefined}><span className="dot"><svg aria-hidden="true"><use href="#ic-meeting" /></svg></span> Conference Room</a>
                </div>
              </li>

              <li><a className="nav__link" href="/#features">Amenities</a></li>
              <li><a className="nav__link" href="/#testimonials">Reviews</a></li>
              <li><a className={"nav__link" + (active === "contact" ? " is-active" : "")} href="/contact-us/" aria-current={active === "contact" ? "page" : undefined}>Contact</a></li>
            </ul>
          </nav>

          <div className="header-cta">
            <a className="header-phone" href="tel:+919567044401"><svg width="16" height="16" aria-hidden="true"><use href="#ic-phone" /></svg> +91 9567 0444 01</a>
            <a className="btn btn--sm" href="/booking/">Book Now <svg className="arrow" width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
            <button className="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="mainNav" aria-label="Open menu"><span></span></button>
          </div>
        </div>
      </header>
      <div className="nav-backdrop" id="navBackdrop" hidden></div>
    </>
  );
}
