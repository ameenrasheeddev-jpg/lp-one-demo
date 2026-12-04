// Ported from the static site (rebuild/). Markup classes match app/globals.css.
import ChatWidget from "./ChatWidget";

export default function SiteFooter() {
  return (
    <>
      {/* ============ FOOTER ============ */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer__grid">
            <div className="footer__brand">
              <img src="/assets/img/lpone-logo.png" alt="LP One – Beyond Co-working" width="150" height="77" loading="lazy" />
              <p>Beyond co-working. Premium, flexible workspaces in Calicut for founders, freelancers and growing teams.</p>
              <div className="footer__socials">
                <a href="https://www.facebook.com/profile.php?id=61571748311758" target="_blank" rel="noopener" aria-label="Facebook"><svg aria-hidden="true"><use href="#ic-fb" /></svg></a>
                <a href="https://www.instagram.com/lp_one_coworking/" target="_blank" rel="noopener" aria-label="Instagram"><svg aria-hidden="true"><use href="#ic-ig" /></svg></a>
                <a href="https://wa.me/919567044401" target="_blank" rel="noopener" aria-label="WhatsApp"><svg aria-hidden="true"><use href="#ic-wa" /></svg></a>
              </div>
            </div>

            <div>
              <h4>Quick Links</h4>
              <ul className="footer__links">
                <li><a href="/">Home</a></li>
                <li><a href="/#workspaces">Workspaces</a></li>
                <li><a href="/#features">Amenities</a></li>
                <li><a href="/#testimonials">Reviews</a></li>
                <li><a href="/contact-us/">Contact Us</a></li>
                <li><a href="/privacy-policy/">Privacy Policy</a></li>
              </ul>
            </div>

            <div>
              <h4>Workspaces</h4>
              <ul className="footer__links">
                <li><a href="/virtual-offices/">Virtual Offices</a></li>
                <li><a href="/day-pass/">Day Pass</a></li>
                <li><a href="/dedicated-desk/">Dedicated Desk</a></li>
                <li><a href="/flexi-desk/">Flexi Desk</a></li>
                <li><a href="/private-offices/">Private Offices</a></li>
                <li><a href="/remote-desk/">Remote Desk</a></li>
                <li><a href="/conference-rooms/">Conference Room</a></li>
              </ul>
            </div>

            <div>
              <h4>Get in touch</h4>
              <ul className="footer__contact">
                <li><svg aria-hidden="true"><use href="#ic-phone" /></svg><span><a href="tel:+919567044401">+91 9567 0444 01</a></span></li>
                <li><svg aria-hidden="true"><use href="#ic-mail" /></svg><span><a href="mailto:lpone@legacypartners.in">lpone@legacypartners.in</a></span></li>
                <li><svg aria-hidden="true"><use href="#ic-pin" /></svg><span>Level 2, Venture Arcade, Mavoor Rd, above Croma, Thondayad, Kozhikode, Kerala 673016</span></li>
                <li><svg aria-hidden="true"><use href="#ic-clock" /></svg><span>Front desk: Mon – Sat, 9 am – 6 pm</span></li>
              </ul>
            </div>
          </div>

          <div className="footer__bottom">
            <span>© <span id="year">2026</span> Legacy Partners. All rights reserved.</span>
            <span>Designed with care · <a href="/">lpone.in</a></span>
          </div>
        </div>
      </footer>

      {/* ============ FLOATING ACTIONS ============ */}
      <div className="float-actions">
        <ChatWidget />
        <a className="float-btn float-btn--wa" href="https://wa.me/919567044401?text=Hi%20LP%20One%2C%20I%27d%20like%20to%20know%20more%20about%20your%20workspaces" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">
          <svg aria-hidden="true"><use href="#ic-wa" /></svg>
        </a>
        <button className="float-btn float-btn--top" id="toTop" type="button" aria-label="Back to top">
          <svg aria-hidden="true"><use href="#ic-up" /></svg>
        </button>
      </div>

      {/* ============ MOBILE ACTION BAR (phones only) ============ */}
      <nav className="mobile-bar" aria-label="Quick actions">
        <a className="mobile-bar__btn" href="tel:+919567044401"><svg aria-hidden="true"><use href="#ic-phone" /></svg><span>Call</span></a>
        <a className="mobile-bar__btn" href="https://wa.me/919567044401?text=Hi%20LP%20One%2C%20I%27d%20like%20to%20know%20more%20about%20your%20workspaces" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#ic-wa" /></svg><span>WhatsApp</span></a>
        <a className="mobile-bar__btn mobile-bar__btn--primary" href="/booking/"><svg aria-hidden="true"><use href="#ic-calendar" /></svg><span>Book now</span></a>
      </nav>
    </>
  );
}
