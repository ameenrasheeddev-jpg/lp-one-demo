// Ported from the static site (rebuild/). Markup classes match app/globals.css.
export default function ConferenceBand() {
  return (
    <>
      {/* ============ CONFERENCE ROOMS BAND ============ */}
      <section className="cta-band" id="conference" data-stack="" aria-label="Conference and meeting rooms">
        <div className="cta-band__media" aria-hidden="true">
          <video data-ambient="" data-src="/assets/video/conference-bg.mp4" poster="/assets/video/conference-bg.jpg" muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1}></video>
        </div>
        <div className="container">
          <div className="cta-band__box" data-reveal="">
            <span className="eyebrow eyebrow--light">Conference &amp; meeting rooms</span>
            <h2>Meet, pitch and present in style</h2>
            <p>
              Fully equipped rooms with high-speed internet, AV facilities and whiteboards — ideal for
              client meetings, team discussions and presentations. Book by the hour for ₹300 per hour, any time from 9 am to 6 pm.
            </p>
            <a className="btn btn--yellow" href="/booking/?type=conference-rooms">Book by the hour <svg className="arrow" width="17" height="17" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
          </div>
        </div>
      </section>
    </>
  );
}
