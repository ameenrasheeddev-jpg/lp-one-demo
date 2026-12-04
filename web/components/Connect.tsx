// Ported from the static site (rebuild/). Markup classes match app/globals.css.
export default function Connect({ name, option, title, eyebrow }: { name?: string; option?: string; title?: string; eyebrow?: string }) {
  return (
    <>
      {/* ============ CONNECT (enquiry + map) ============ */}
      <section className="section connect" id="enquire">
        <div className="container">
          <div className="section-head" data-reveal="">
            <span className="eyebrow">{eyebrow ?? "Have an enquiry?"}</span>
            {title ? <h2>{title}</h2> : name ?<h2>Enquire about a <span className="accent">{name}</span></h2> : <h2>Connect with <span className="accent">LP One</span></h2>}
          </div>

          <div className="connect__grid">
            <div className="connect__info" id="location" data-reveal="left">
              <div className="info-cards">
                <a className="info-card" href="mailto:lpone@legacypartners.in">
                  <i><svg aria-hidden="true"><use href="#ic-mail" /></svg></i>
                  <span><strong>Email</strong><span>lpone@legacypartners.in</span></span>
                </a>
                <a className="info-card" href="tel:+919567044401">
                  <i><svg aria-hidden="true"><use href="#ic-phone" /></svg></i>
                  <span><strong>Phone / WhatsApp</strong><span>+91 9567 0444 01</span></span>
                </a>
                <div className="info-card">
                  <i><svg aria-hidden="true"><use href="#ic-clock" /></svg></i>
                  <span><strong>Front desk</strong><span>Monday – Saturday, 9 am – 6 pm · On-site parking</span></span>
                </div>
              </div>

              <div className="connect__socials">
                <a href="https://www.facebook.com/profile.php?id=61571748311758" target="_blank" rel="noopener" aria-label="LP One on Facebook"><svg aria-hidden="true"><use href="#ic-fb" /></svg></a>
                <a href="https://www.instagram.com/lp_one_coworking/" target="_blank" rel="noopener" aria-label="LP One on Instagram"><svg aria-hidden="true"><use href="#ic-ig" /></svg></a>
                <a href="https://wa.me/919567044401" target="_blank" rel="noopener" aria-label="Chat with LP One on WhatsApp"><svg aria-hidden="true"><use href="#ic-wa" /></svg></a>
              </div>

              <div className="connect__map">
                <iframe title="Map showing LP One coworking space, Venture Arcade, Mavoor Road, Kozhikode" src="https://www.google.com/maps?q=Venture%20Arcade%2C%20Mavoor%20Road%2C%20Thondayad%2C%20Kozhikode%2C%20Kerala%20673016&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe>
                <a className="btn btn--sm" href="https://maps.app.goo.gl/kbLtNhrsedBianxx5" target="_blank" rel="noopener">Get directions <svg className="arrow" width="16" height="16" aria-hidden="true"><use href="#ic-arrow" /></svg></a>
              </div>
            </div>

            <div className="form-card" data-reveal="right">
              <h3>Quick quote</h3>
              <p>Fill in a few details — no spam, ever.</p>

              <form id="enquiryForm" noValidate>
                <div className="hp-field" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="f-name">Full name <span>*</span></label>
                    <input type="text" id="f-name" name="name" autoComplete="name" placeholder="Your name" required />
                    <span className="field__error">Please enter your name.</span>
                  </div>
                  <div className="field">
                    <label htmlFor="f-phone">Phone <span>*</span></label>
                    <input type="tel" id="f-phone" name="phone" autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" required />
                    <span className="field__error">Enter a valid 10-digit phone number.</span>
                  </div>
                  <div className="field field--full">
                    <label htmlFor="f-email">Email <span>*</span></label>
                    <input type="email" id="f-email" name="email" autoComplete="email" placeholder="you@company.com" required />
                    <span className="field__error">Enter a valid email address.</span>
                  </div>
                  <div className="field field--full">
                    <label htmlFor="f-space">Workspace of interest</label>
                    <select id="f-space" name="workspace" defaultValue={option ?? ""}>
                      <option value="">Select a workspace…</option>
                      <option>Day Pass</option>
                      <option>Flexi Desk</option>
                      <option>Dedicated Desk</option>
                      <option>Private Office</option>
                      <option>Remote Desk</option>
                      <option>Virtual Office</option>
                      <option>Conference Room (₹300/hour)</option>
                      <option>Not sure yet — advise me</option>
                    </select>
                  </div>
                  <div className="field field--full">
                    <label htmlFor="f-team">How many people need a workspace?</label>
                    <select id="f-team" name="team_size">
                      <option value="">Select team size…</option>
                      <option>Just me</option>
                      <option>2 – 5</option>
                      <option>6 – 10</option>
                      <option>11 – 20</option>
                      <option>More than 20</option>
                    </select>
                  </div>
                  <div className="field field--full">
                    <label htmlFor="f-msg">Message</label>
                    <textarea id="f-msg" name="message" placeholder="Move-in date, questions, anything else…"></textarea>
                  </div>
                  <div className="field field--full">
                    <button className="btn btn--block" type="submit" id="submitBtn">
                      Send message <svg className="arrow" width="17" height="17" aria-hidden="true"><use href="#ic-arrow" /></svg>
                    </button>
                  </div>
                </div>
                <p className="form-note">** We respect your privacy. Your information will only be used to respond to your enquiry and will not be shared with third parties.</p>
              </form>

              <div className="form-success" id="formSuccess" role="status" aria-live="polite">
                <i><svg width="30" height="30" aria-hidden="true"><use href="#ic-check" /></svg></i>
                <h3>Thank you — enquiry received!</h3>
                <p>Our team will contact you shortly. Need it faster? Chat with us on WhatsApp.</p>
                <a className="btn btn--yellow" href="https://wa.me/919567044401?text=Hi%20LP%20One%2C%20I%27d%20like%20to%20know%20more%20about%20your%20workspaces" target="_blank" rel="noopener">
                  <svg width="18" height="18" aria-hidden="true"><use href="#ic-wa" /></svg> Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
