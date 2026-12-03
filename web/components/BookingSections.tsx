// Ported from the static site (rebuild/). Markup classes match app/globals.css.
export default function BookingSections() {
  return (
    <>
      {/* ============ BOOKING HERO ============ */}
      <section className="hero page-hero page-hero--compact" aria-label="Book your space at LP One">
        <div className="hero__media" aria-hidden="true">
          <div className="hero__slide is-active" style={{ "backgroundImage": "url('/assets/video/pages/conference-rooms.jpg')" } as React.CSSProperties}></div>
        </div>
        <div className="hero__overlay" aria-hidden="true"></div>
        <div className="container hero__inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><a href="/">Home</a></li>
              <li><span aria-current="page">Book</span></li>
            </ol>
          </nav>
          <h1 className="page-hero__title">
            <span className="page-hero__name">Book your space</span>
            <span className="page-hero__sub">Day passes, conference rooms and free tours</span>
          </h1>
        </div>
      </section>

      {/* ============ BOOKING FLOW ============ */}
      <section className="section booking" id="booking">
        <div className="container">
          <p className="bk-demo" role="note"><svg aria-hidden="true"><use href="#ic-sparkle" /></svg> No payment now. Conference rooms are ₹300 per hour; for day passes the LP One team will send you a quote. We confirm availability by phone, email or WhatsApp.</p>

          <div className="bk-grid">
            <form className="bk-card" id="bookingForm" noValidate>
              <div className="hp-field" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <ol className="bk-steps" aria-label="Booking steps">
                <li className="is-current" data-step-dot="1"><span>1</span> Space</li>
                <li data-step-dot="2"><span>2</span> Date &amp; time</li>
                <li data-step-dot="3"><span>3</span> Your details</li>
                <li data-step-dot="4"><span>4</span> Review</li>
              </ol>

              {/* step 1 */}
              <fieldset className="bk-step is-active" data-step="1">
                <legend className="bk-step__title" tabIndex={-1}>What would you like to book?</legend>
                <div className="bk-types">
                <label className="bk-type">
                  <input type="radio" name="type" value="day-pass" />
                  <span className="bk-type__img" style={{ "backgroundImage": "url('/assets/img/cards/day-pass.jpg')" } as React.CSSProperties}></span>
                  <span className="bk-type__body">
                    <i><svg aria-hidden="true"><use href="#ic-clock" /></svg></i>
                    <strong>Day Pass</strong>
                    <small>Any open desk, 9 am – 6 pm</small>
                  </span>
                </label>
                <label className="bk-type">
                  <input type="radio" name="type" value="conference-rooms" />
                  <span className="bk-type__img" style={{ "backgroundImage": "url('/assets/img/cards/conference-rooms.jpg')" } as React.CSSProperties}></span>
                  <span className="bk-type__body">
                    <i><svg aria-hidden="true"><use href="#ic-meeting" /></svg></i>
                    <strong>Conference Room</strong>
                    <small>₹300 per hour, 9 am – 6 pm</small>
                  </span>
                </label>
                <label className="bk-type">
                  <input type="radio" name="type" value="tour" />
                  <span className="bk-type__img" style={{ "backgroundImage": "url('/assets/img/cards/private-offices.jpg')" } as React.CSSProperties}></span>
                  <span className="bk-type__body">
                    <i><svg aria-hidden="true"><use href="#ic-pin" /></svg></i>
                    <strong>Free tour</strong>
                    <small>See a workspace before you decide</small>
                  </span>
                </label>
                </div>
                <div className="field bk-tour-space" hidden>
                  <label htmlFor="bk-space">Which workspace are you interested in?</label>
                  <select id="bk-space" name="space">
                    <option value="virtual-offices">Virtual Office</option>
                    <option value="dedicated-desk">Dedicated Desk</option>
                    <option value="flexi-desk">Flexi Desk</option>
                    <option value="private-offices">Private Office</option>
                    <option value="remote-desk">Remote Desk</option>
                    <option value="not-sure">Not sure yet — show me around</option>
                  </select>
                </div>
                <p className="bk-error" data-error="1" role="alert"></p>
              </fieldset>

              {/* step 2 */}
              <fieldset className="bk-step" data-step="2" hidden>
                <legend className="bk-step__title" tabIndex={-1}>Pick a date</legend>
                <div className="bk-cal" id="bkCal">
                  <div className="bk-cal__head">
                    <button type="button" className="bk-cal__nav" data-cal="-1" aria-label="Previous month"><svg aria-hidden="true"><use href="#ic-arrow-left" /></svg></button>
                    <strong className="bk-cal__month" id="bkCalMonth" aria-live="polite"></strong>
                    <button type="button" className="bk-cal__nav" data-cal="1" aria-label="Next month"><svg aria-hidden="true"><use href="#ic-arrow" /></svg></button>
                  </div>
                  <div className="bk-cal__dow" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
                  <div className="bk-cal__grid" id="bkCalGrid" role="grid" aria-label="Choose a date"></div>
                  <p className="bk-cal__legend"><span className="dot dot--free"></span> Available <span className="dot dot--few"></span> Filling up <span className="dot dot--off"></span> Unavailable / closed (Sundays)</p>
                </div>
                <div className="bk-time" id="bkTime"></div>
                <p className="bk-error" data-error="2" role="alert"></p>
              </fieldset>

              {/* step 3 */}
              <fieldset className="bk-step" data-step="3" hidden>
                <legend className="bk-step__title" tabIndex={-1}>Your details</legend>
                <div className="bk-people">
                  <span id="bkPeopleLabel">People</span>
                  <div className="bk-counter" role="group" aria-labelledby="bkPeopleLabel">
                    <button type="button" data-people="-1" aria-label="Fewer people">−</button>
                    <output id="bkPeople" aria-live="polite">1</output>
                    <button type="button" data-people="1" aria-label="More people">+</button>
                  </div>
                  <small id="bkPeopleHint"></small>
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="bk-name">Full name <span>*</span></label>
                    <input type="text" id="bk-name" name="name" autoComplete="name" required />
                    <span className="field__error">Please enter your name.</span>
                  </div>
                  <div className="field">
                    <label htmlFor="bk-phone">Phone <span>*</span></label>
                    <input type="tel" id="bk-phone" name="phone" autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" required />
                    <span className="field__error">Enter a valid 10-digit phone number.</span>
                  </div>
                  <div className="field">
                    <label htmlFor="bk-email">Email <span>*</span></label>
                    <input type="email" id="bk-email" name="email" autoComplete="email" required />
                    <span className="field__error">Enter a valid email address.</span>
                  </div>
                  <div className="field">
                    <label htmlFor="bk-company">Company <small>(optional)</small></label>
                    <input type="text" id="bk-company" name="company" autoComplete="organization" />
                  </div>
                  <div className="field field--full">
                    <label htmlFor="bk-notes">Anything we should know? <small>(optional)</small></label>
                    <textarea id="bk-notes" name="notes" rows={3} placeholder="Arrival time, equipment needed, purpose of the meeting…"></textarea>
                  </div>
                </div>
              </fieldset>

              {/* step 4 */}
              <fieldset className="bk-step" data-step="4" hidden>
                <legend className="bk-step__title" tabIndex={-1}>Review your booking</legend>
                <dl className="bk-review" id="bkReview"></dl>
                <label className="bk-check">
                  <input type="checkbox" id="bkAgree" />
                  <span>I understand this is a booking request. LP One will confirm the price and availability by phone, email or WhatsApp.</span>
                </label>
                <p className="bk-error" data-error="4" role="alert"></p>
              </fieldset>

              <div className="bk-actions">
                <button type="button" className="btn btn--outline" id="bkBack" hidden>Back</button>
                <button type="button" className="btn" id="bkNext">Continue <svg className="arrow" width="17" height="17" aria-hidden="true"><use href="#ic-arrow" /></svg></button>
              </div>

              {/* confirmation */}
              <div className="bk-done" id="bkDone" hidden tabIndex={-1}>
                <i><svg width="30" height="30" aria-hidden="true"><use href="#ic-check" /></svg></i>
                <h2>Booking request received</h2>
                <p>Reference <strong id="bkRef"></strong></p>
                <dl className="bk-review" id="bkDoneReview"></dl>
                <p className="bk-done__note" id="bkTracked" hidden>The LP One team has your request and will call you to confirm.</p>
                <p className="bk-done__note">Send it to the LP One team on WhatsApp to get the fastest confirmation.</p>
                <div className="bk-done__actions">
                  <a className="btn btn--yellow" id="bkWhatsApp" target="_blank" rel="noopener"><svg width="18" height="18" aria-hidden="true"><use href="#ic-wa" /></svg> Send on WhatsApp</a>
                  <button type="button" className="btn btn--outline" id="bkIcs"><svg width="18" height="18" aria-hidden="true"><use href="#ic-clock" /></svg> Add to calendar</button>
                  <button type="button" className="btn btn--outline" id="bkAgain">New booking</button>
                </div>
              </div>
            </form>

            <aside className="bk-summary" aria-label="Booking summary">
              <div className="bk-summary__img" id="bkSumImg"></div>
              <div className="bk-summary__body">
                <span className="eyebrow">Your booking</span>
                <h3 id="bkSumTitle">Choose a space</h3>
                <ul>
                  <li><svg aria-hidden="true"><use href="#ic-clock" /></svg> <span id="bkSumDate">Date not chosen yet</span></li>
                  <li><svg aria-hidden="true"><use href="#ic-users" /></svg> <span id="bkSumPeople">1 person</span></li>
                  <li><svg aria-hidden="true"><use href="#ic-pin" /></svg> <span>Level 2, Venture Arcade, Mavoor Rd, Kozhikode</span></li>
                </ul>
                <div className="bk-summary__price"><span>Price</span><strong id="bkSumPrice">Quoted on request</strong></div>
                <p className="bk-summary__help">Questions? Call <a href="tel:+919567044401">+91 9567 0444 01</a></p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
