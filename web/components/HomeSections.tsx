// Ported from the static site (rebuild/). Markup classes match app/globals.css.
export default function HomeSections() {
  return (
    <>
      {/* ============ HERO ============ */}
      <section className="hero" data-stack="" aria-label="Welcome to LP One coworking space in Calicut">
        <div className="hero__media" aria-hidden="true">
          <div className="hero__slide is-active" style={{ "backgroundImage": "url('/assets/video/hero-poster.jpg')" } as React.CSSProperties}></div>
          <div className="hero__slide" style={{ "backgroundImage": "url('/assets/img/hero-2.jpg')" } as React.CSSProperties}></div>
          <div className="hero__slide" style={{ "backgroundImage": "url('/assets/img/hero-3.jpg')" } as React.CSSProperties}></div>
          {/* Video banner: one pre-edited seamless loop (built by tools/build-hero-video.ps1:
               watermarks + black bars already removed, crossfades baked in), played with the native loop.
               Several entries here would play as a crossfading playlist instead; "crop"
               (top right bottom left, fractions of the frame) and "start" (seconds) are optional. */}
          <div className="hero__video" id="heroVideo" data-clips={"[\n      {\"src\":\"/assets/video/hero-loop.mp4\"}\n    ]"}>
            <video muted playsInline preload="none" disablePictureInPicture tabIndex={-1}></video>
            <video muted playsInline preload="none" disablePictureInPicture tabIndex={-1}></video>
          </div>
        </div>
        <div className="hero__overlay" aria-hidden="true"></div>
        <div className="hero__glow" aria-hidden="true"></div>
        <div className="hero__glow hero__glow--2" aria-hidden="true"></div>

        <div className="container hero__inner">
          <h1 className="hero__kicker"><i aria-hidden="true"></i> Premium coworking space in Calicut</h1>

          <p className="hero__title">
            <span className="sr-only">Beyond co-working, built for founders, growing teams, freelancers and remote professionals.</span>
            <span aria-hidden="true">
              <span className="word" style={{ "--i": "0" } as React.CSSProperties}><span>Built</span></span>{" "}
              <span className="word" style={{ "--i": "1" } as React.CSSProperties}><span>for</span></span>
              <span className="hero__rotator" id="heroRotator" style={{ "--i": "2" } as React.CSSProperties}>
                <em className="is-on">founders</em>
                <em>growing teams</em>
                <em>freelancers</em>
                <em>remote pros</em>
                <em>big ideas</em>
              </span>
            </span>
          </p>

          <p className="hero__lead">
            Flexi desks, private offices, meeting rooms and virtual offices at Venture Arcade, Mavoor Road.
            <span className="hero__perks"><span><svg aria-hidden="true"><use href="#ic-wifi" /></svg>Free Wi-Fi</span><span><svg aria-hidden="true"><use href="#ic-coffee" /></svg>Free coffee</span></span>
          </p>

          <div className="hero__actions">
            <a className="btn btn--yellow" href="/booking/?type=tour">Book a free tour <svg className="arrow" width="17" height="17" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
            <a className="btn btn--ghost hero__alt" href="#workspaces">Explore workspaces</a>
          </div>
        </div>

        <div className="hero__dots" id="heroDots" role="tablist" aria-label="Hero slides">
          <button type="button" role="tab" aria-selected="true" aria-label="Slide 1"></button>
          <button type="button" role="tab" aria-selected="false" aria-label="Slide 2"></button>
          <button type="button" role="tab" aria-selected="false" aria-label="Slide 3"></button>
        </div>
        <button className="hero__toggle" type="button" id="heroToggle" aria-label="Pause background video" aria-pressed="false" hidden></button>
        <a className="hero__scroll" href="#about" aria-label="Scroll to next section"></a>
      </section>

      {/* ============ STATEMENT: words light up as you scroll (assets/js/main.js) ============ */}
      <section className="statement" data-stack="" aria-label="About LP One">
        <div className="statement__pin">
          <div className="container">
            <span className="eyebrow eyebrow--light">Beyond co-working</span>
            <p className="statement__text" data-words="">More than a desk. <span className="accent">LP One</span> is a business hub in the heart of Calicut, where founders, freelancers and growing teams get a professional address, rooms to meet and a community to grow with.</p>
          </div>
        </div>
      </section>

      {/* ============ WELCOME + STATS ============ */}
      <section className="section welcome" id="about" data-stack="">
        <div className="container">
          <div className="welcome__grid">
            <div className="welcome__text" data-reveal="left">
              <span className="eyebrow">Welcome to LP One</span>
              <h2 className="welcome__title">Coworking in Calicut, <span className="accent">beyond co-working</span></h2>
              <p>
                More than a desk — LPOne is a business hub. Alongside beautifully designed workspaces you
                get a professional address, on-demand meeting rooms, curated events and a community of
                founders, freelancers and growing teams in the heart of Kozhikode. Flexible plans, no
                long-term lease, and parking right on Mavoor Road.
              </p>

              <div className="info-cards">
                <a className="info-card" href="https://maps.app.goo.gl/kbLtNhrsedBianxx5" target="_blank" rel="noopener">
                  <i><svg aria-hidden="true"><use href="#ic-pin" /></svg></i>
                  <span><strong>Office location</strong><span>Level 2, Venture Arcade, Mavoor Rd, above Croma, Kozhikode</span></span>
                </a>
                <a className="info-card" href="tel:+919567044401">
                  <i><svg aria-hidden="true"><use href="#ic-phone" /></svg></i>
                  <span><strong>Phone</strong><span>+91 9567 0444 01 · Call or WhatsApp</span></span>
                </a>
              </div>

              <a className="btn" href="#workspaces">See our workspaces <svg className="arrow" width="17" height="17" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
            </div>

            <div className="welcome__media" data-reveal="right">
              <div className="welcome__frame">
                <img src="/assets/video/welcome.jpg" alt="Pantry with round glass tables and garden-view windows at LP One, Calicut" width="480" height="600" loading="lazy" decoding="async" />
                <video data-ambient="" data-src="/assets/video/welcome.mp4" muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}></video>
              </div>
              <div className="welcome__badge">
                <i><svg aria-hidden="true"><use href="#ic-office" /></svg></i>
                <ul>
                  <li><svg aria-hidden="true"><use href="#ic-pin" /></svg> Venture Arcade, Level 2, Mavoor Road, Calicut</li>
                  <li><svg aria-hidden="true"><use href="#ic-clock" /></svg> Mon – Sat: 9 am – 6 pm</li>
                  <li><svg aria-hidden="true"><use href="#ic-phone" /></svg> +91 9567 0444 01</li>
                </ul>
              </div>
              <span className="welcome__word" aria-hidden="true">LP ONE</span>
            </div>
          </div>

          <div className="stats" style={{ "marginTop": "clamp(44px,6vw,80px)" } as React.CSSProperties}>
            <div className="stat" data-reveal="" style={{ "--d": "0ms" } as React.CSSProperties}>
              <div className="stat__num"><span className="count" data-count="8">0</span></div>
              <div className="stat__label">Workspace formats</div>
            </div>
            <div className="stat" data-reveal="" style={{ "--d": "90ms" } as React.CSSProperties}>
              <div className="stat__num"><span className="count" data-count="11">0</span><sup>+</sup></div>
              <div className="stat__label">On-site amenities</div>
            </div>
            <div className="stat" data-reveal="" style={{ "--d": "180ms" } as React.CSSProperties}>
              <div className="stat__num"><span className="count" data-count="100">0</span><sup>%</sup></div>
              <div className="stat__label">Power backup &amp; A/C</div>
            </div>
            <div className="stat" data-reveal="" style={{ "--d": "270ms" } as React.CSSProperties}>
              <div className="stat__num"><span className="count" data-count="9">0</span>–<span className="count" data-count="6">0</span></div>
              <div className="stat__label">Front desk, daily</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ WORKSPACES ============ */}
      <section className="section workspaces" id="workspaces" data-stack="">
        <div className="container">
          <div className="section-head section-head--center" data-reveal="">
            <span className="eyebrow">Our Workspaces</span>
            <h2>Find the setup that fits <span className="accent">how you work</span></h2>
            <p>Eight ways to work at LPOne — by the day, the month or long-term. Every option includes free high-speed Wi-Fi, free coffee, air-conditioning, power backup and community access.</p>
          </div>

          <div className="cards cards--tiles cards--8">
            <article className="card" data-reveal="" style={{ "--d": "0ms" } as React.CSSProperties}>
              <div className="card__media">
                <img src="/assets/img/cards/virtual-offices.jpg" alt="Virtual office service at LP One Calicut" width="800" height="600" loading="lazy" decoding="async" />
                <video className="card__video" data-ambient="" data-src="/assets/video/cards/virtual-offices.mp4" muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}></video>
                <span className="card__tag">Virtual Office</span>
              </div>
              <div className="card__body">
                <span className="card__fit"><svg aria-hidden="true"><use href="#ic-check" /></svg>Best for: GST &amp; company registration</span>
                <h3>Virtual Offices</h3>
                <p>A professional presence without a physical workspace.</p>
                <ul className="card__list">
                  <li>Prestigious business address for mail &amp; official use</li>
                  <li>Call handling, reception &amp; flexible business support</li>
                  <li>Meeting rooms and coworking access when needed</li>
                </ul>
                <div className="card__foot">
                  <a className="link-more" href="/virtual-offices/">Learn more <svg width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
                </div>
              </div>
            </article>

            <article className="card" data-reveal="" style={{ "--d": "80ms" } as React.CSSProperties}>
              <div className="card__media">
                <img src="/assets/img/cards/day-pass.jpg" alt="Pantry with round glass tables used by Day Pass guests at LP One Calicut" width="800" height="600" loading="lazy" decoding="async" />
                <video className="card__video" data-ambient="" data-src="/assets/video/cards/day-pass.mp4" muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}></video>
                <span className="card__tag">Day Pass</span>
              </div>
              <div className="card__body">
                <span className="card__fit"><svg aria-hidden="true"><use href="#ic-check" /></svg>Best for: A single day of work</span>
                <h3>Day Pass</h3>
                <p>A fully equipped desk for the day — no membership needed.</p>
                <ul className="card__list">
                  <li>Any open desk with high-speed Wi-Fi</li>
                  <li>Pantry, printing &amp; meeting rooms on demand</li>
                  <li>No membership or commitment</li>
                </ul>
                <div className="card__foot">
                  <a className="link-more" href="/day-pass/">Learn more <svg width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
                </div>
              </div>
            </article>

            <article className="card" data-reveal="" style={{ "--d": "160ms" } as React.CSSProperties}>
              <div className="card__media">
                <img src="/assets/img/cards/dedicated-desk.jpg" alt="Dedicated desks reserved for members at LP One" width="800" height="600" loading="lazy" decoding="async" />
                <video className="card__video" data-ambient="" data-src="/assets/video/cards/dedicated-desk.mp4" muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}></video>
                <span className="card__tag">Dedicated Desk</span>
              </div>
              <div className="card__body">
                <span className="card__fit"><svg aria-hidden="true"><use href="#ic-check" /></svg>Best for: Your own desk, every day</span>
                <h3>Dedicated Desk</h3>
                <p>Your personal workspace in a collaborative environment.</p>
                <ul className="card__list">
                  <li>A fixed desk reserved exclusively for you</li>
                  <li>24/7 access, high-speed internet &amp; essentials</li>
                  <li>Personal storage to secure your belongings</li>
                </ul>
                <div className="card__foot">
                  <a className="link-more" href="/dedicated-desk/">Learn more <svg width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
                </div>
              </div>
            </article>

            <article className="card" data-reveal="" style={{ "--d": "240ms" } as React.CSSProperties}>
              <div className="card__media">
                <img src="/assets/img/cards/flexi-desk.jpg" alt="Flexible hot desks in the shared lounge at LP One" width="800" height="600" loading="lazy" decoding="async" />
                <video className="card__video" data-ambient="" data-src="/assets/video/cards/flexi-desk.mp4" muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}></video>
                <span className="card__tag">Flexi Desk</span>
              </div>
              <div className="card__body">
                <span className="card__fit"><svg aria-hidden="true"><use href="#ic-check" /></svg>Best for: Flexible schedules</span>
                <h3>Flexi Desk</h3>
                <p>Work in a shared space with a vibrant community.</p>
                <ul className="card__list">
                  <li>Choose any available desk in a dynamic floor</li>
                  <li>Network with startups, freelancers &amp; professionals</li>
                  <li>Ergonomic seating and everything you need to plug in</li>
                </ul>
                <div className="card__foot">
                  <a className="link-more" href="/flexi-desk/">Learn more <svg width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
                </div>
              </div>
            </article>

            <article className="card" data-reveal="" style={{ "--d": "80ms" } as React.CSSProperties}>
              <div className="card__media">
                <img src="/assets/img/cards/private-offices.jpg" alt="Fully furnished private office at LP One Kozhikode" width="800" height="600" loading="lazy" decoding="async" />
                <video className="card__video" data-ambient="" data-src="/assets/video/cards/private-offices.mp4" muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}></video>
                <span className="card__tag">Private Office</span>
              </div>
              <div className="card__body">
                <span className="card__fit"><svg aria-hidden="true"><use href="#ic-check" /></svg>Best for: Teams that need privacy</span>
                <h3>Private Offices</h3>
                <p>Your exclusive workspace for privacy and productivity.</p>
                <ul className="card__list">
                  <li>Fully furnished offices for individuals and teams</li>
                  <li>Quiet, secure and distraction-free</li>
                  <li>High-speed internet, meeting rooms &amp; premium amenities</li>
                </ul>
                <div className="card__foot">
                  <a className="link-more" href="/private-offices/">Learn more <svg width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
                </div>
              </div>
            </article>

            <article className="card" data-reveal="" style={{ "--d": "160ms" } as React.CSSProperties}>
              <div className="card__media">
                <img src="/assets/img/cards/remote-desk.jpg" alt="Remote desk plan with business address support at LP One" width="800" height="600" loading="lazy" decoding="async" />
                <video className="card__video" data-ambient="" data-src="/assets/video/cards/remote-desk.mp4" muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}></video>
                <span className="card__tag">Remote Desk</span>
              </div>
              <div className="card__body">
                <span className="card__fit"><svg aria-hidden="true"><use href="#ic-check" /></svg>Best for: Remote workers</span>
                <h3>Remote Desk</h3>
                <p>Work from anywhere with a professional business presence.</p>
                <ul className="card__list">
                  <li>A premium business address for credibility</li>
                  <li>Coworking and meeting room usage as needed</li>
                  <li>Mail handling, call forwarding &amp; virtual support</li>
                </ul>
                <div className="card__foot">
                  <a className="link-more" href="/remote-desk/">Learn more <svg width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
                </div>
              </div>
            </article>

            <article className="card" data-reveal="" style={{ "--d": "240ms" } as React.CSSProperties}>
              <div className="card__media">
                <img src="/assets/img/cards/conference-rooms.jpg" alt="Conference room with TV and whiteboard at LP One Calicut" width="800" height="600" loading="lazy" decoding="async" />
                <video className="card__video" data-ambient="" data-src="/assets/video/cards/conference-rooms.mp4" muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1}></video>
                <span className="card__tag">Conference Room</span>
              </div>
              <div className="card__body">
                <span className="card__fit"><svg aria-hidden="true"><use href="#ic-check" /></svg>Best for: Meetings &amp; workshops</span>
                <h3>Conference Room</h3>
                <p>The whole room for your team, at ₹300 per hour.</p>
                <ul className="card__list">
                  <li>Large meeting table &amp; ergonomic seating</li>
                  <li>High-speed internet, AV facilities &amp; whiteboards</li>
                  <li>Book by the hour, 9 am – 6 pm</li>
                </ul>
                <div className="card__foot">
                  <a className="link-more" href="/conference-rooms/">Learn more <svg width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
                </div>
              </div>
            </article>
          </div>
          <p className="swipe-hint" aria-hidden="true">Swipe to see more <svg><use href="#ic-arrow" /></svg></p>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="section features-band" id="features" data-stack="">
        {/* looping background footage (tools/build-section-videos.ps1); poster shows until it loads */}
        <div className="features-band__media" aria-hidden="true">
          <video data-ambient="" data-src="/assets/video/features-bg.mp4" poster="/assets/video/features-bg.jpg" muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1}></video>
        </div>
        <div className="container">
          <div className="section-head section-head--center" data-reveal="">
            <span className="eyebrow eyebrow--light">Our Features</span>
            <h2>Everything you need, <span className="accent">already in place</span></h2>
            <p>From free Wi-Fi and free coffee to a prayer hall — the details that make a full workday comfortable.</p>
          </div>

          <div className="features">
            <div className="feature" data-reveal="" style={{ "--d": "0ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-wifi" /></svg></div>
              <h3>Free High-Speed Wi-Fi</h3><p>Fast, secure Wi-Fi on every desk — included free.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "60ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-coffee" /></svg></div>
              <h3>Free Coffee</h3><p>Freshly brewed coffee in the pantry, all day — on the house.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "60ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-cctv" /></svg></div>
              <h3>24×7 CCTV</h3><p>Monitored premises around the clock.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "180ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-prayer" /></svg></div>
              <h3>Prayer Hall</h3><p>A quiet, dedicated space for prayer.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "0ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-bell" /></svg></div>
              <h3>Front Desk</h3><p>Reception support, 9 am to 6 pm daily.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "120ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-sparkle" /></svg></div>
              <h3>Housekeeping</h3><p>Daily cleaning and full maintenance.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "180ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-sofa" /></svg></div>
              <h3>Visitors Lounge</h3><p>A welcoming space for your guests.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "0ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-car" /></svg></div>
              <h3>Parking Facility</h3><p>Hassle-free parking on site.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "60ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-pin" /></svg></div>
              <h3>Easy-Access Location</h3><p>Right on Mavoor Road, Thondayad.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "120ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-printer" /></svg></div>
              <h3>Office Essentials</h3><p>Printing, scanning and stationery.</p>
            </div>
            <div className="feature" data-reveal="" style={{ "--d": "180ms" } as React.CSSProperties}>
              <div className="feature__icon"><svg aria-hidden="true"><use href="#ic-shield" /></svg></div>
              <h3>Power Backup</h3><p>Uninterrupted, air-conditioned work.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="section section--tint" id="testimonials" data-stack="">
        <div className="container">
          <div className="section-head section-head--center" data-reveal="">
            <span className="eyebrow">Testimonials</span>
            <h2>Loved by the people who <span className="accent">work here</span></h2>
          </div>

          <div className="quotes" data-reveal="">
            <div className="quotes__viewport">
              <div className="quotes__track" id="quotesTrack">

                <figure className="quote">
                  <div className="quote__inner">
                    <span className="quote__mark" aria-hidden="true">“</span>
                    <div>
                      <div className="stars" aria-label="5 out of 5 stars">
                        <svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg>
                      </div>
                      <blockquote><p>A premium workspace experience! LPOne Coworking provides everything a professional needs — fast Wi-Fi, well-equipped meeting rooms and a great atmosphere. The team is always helpful, and the facilities are top-notch. Highly recommended!</p></blockquote>
                      <figcaption className="quote__who">
                        <span className="quote__avatar" aria-hidden="true">RM</span>
                        <span><strong>Rahul M.</strong><span>Startup Founder</span></span>
                      </figcaption>
                    </div>
                  </div>
                </figure>

                <figure className="quote">
                  <div className="quote__inner">
                    <span className="quote__mark" aria-hidden="true">“</span>
                    <div>
                      <div className="stars" aria-label="5 out of 5 stars">
                        <svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg>
                      </div>
                      <blockquote><p>Finding a coworking space that combines comfort and productivity is rare, but LPOne has nailed it! The location is perfect, the environment is inspiring, and the amenities are outstanding.</p></blockquote>
                      <figcaption className="quote__who">
                        <span className="quote__avatar" aria-hidden="true">AK</span>
                        <span><strong>Aisha K.</strong><span>Digital Marketer</span></span>
                      </figcaption>
                    </div>
                  </div>
                </figure>

                <figure className="quote">
                  <div className="quote__inner">
                    <span className="quote__mark" aria-hidden="true">“</span>
                    <div>
                      <div className="stars" aria-label="5 out of 5 stars">
                        <svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg>
                      </div>
                      <blockquote><p>LPOne is more than just an office space — it&apos;s a community of professionals and entrepreneurs. The collaborative environment has helped me connect with like-minded people and grow my business.</p></blockquote>
                      <figcaption className="quote__who">
                        <span className="quote__avatar" aria-hidden="true">VR</span>
                        <span><strong>Vivek R.</strong><span>Business Consultant</span></span>
                      </figcaption>
                    </div>
                  </div>
                </figure>

                <figure className="quote">
                  <div className="quote__inner">
                    <span className="quote__mark" aria-hidden="true">“</span>
                    <div>
                      <div className="stars" aria-label="5 out of 5 stars">
                        <svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg><svg aria-hidden="true"><use href="#ic-star" /></svg>
                      </div>
                      <blockquote><p>LPOne Coworking is not just a workspace — it&apos;s a business hub! The team helps with everything from business registration, legal compliance and taxation to providing a high-quality office space. It&apos;s the ideal place to establish and expand your business.</p></blockquote>
                      <figcaption className="quote__who">
                        <span className="quote__avatar" aria-hidden="true">VaR</span>
                        <span><strong>Vaishak R.</strong><span>Finance Consultant</span></span>
                      </figcaption>
                    </div>
                  </div>
                </figure>

              </div>
            </div>

            <div className="quotes__nav">
              <button className="quotes__btn" type="button" id="quotePrev" aria-label="Previous testimonial"><svg aria-hidden="true"><use href="#ic-arrow-left" /></svg></button>
              <div className="quotes__dots" id="quoteDots"></div>
              <button className="quotes__btn" type="button" id="quoteNext" aria-label="Next testimonial"><svg aria-hidden="true"><use href="#ic-arrow" /></svg></button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
