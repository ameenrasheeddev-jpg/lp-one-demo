// Ported from the static site (rebuild/). Markup classes match app/globals.css.
export default function JoinBand() {
  return (
    <>
      {/* ============ JOIN BAND ============ */}
      <section className="cta-band cta-band--join" aria-label="Join the LP One community">
        <div className="cta-band__media" aria-hidden="true">
          <video data-ambient="" data-src="/assets/video/join-bg.mp4" poster="/assets/video/join-bg.jpg" muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1}></video>
        </div>
        <div className="container">
          <div className="cta-band__box cta-band__box--plain" data-reveal="">
            <h2>Join the LP One community</h2>
            <p>
              Freelancer, startup or established business — there&apos;s a desk, a cabin or an address here
              for you. Come and see the space before you decide.
            </p>
            <div className="cta-band__actions">
              <a className="btn btn--yellow" href="#enquire">Book a free tour <svg className="arrow" width="17" height="17" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
              <a className="btn btn--ghost" href="https://wa.me/919567044401?text=Hi%20LP%20One%2C%20I%27d%20like%20to%20know%20more%20about%20your%20workspaces" target="_blank" rel="noopener">Chat on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
