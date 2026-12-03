// Booking flow, ported from rebuild/assets/js/booking.js. Runs once on /booking (components/BookingScript.tsx).
/* =========================================================
   LP One — booking flow (MOCK)
   No payment and no server: the visitor gets a reference, an
   .ics calendar file and a pre-filled WhatsApp message to LP One.
   Availability below is SAMPLE data so the calendar looks real.
   ========================================================= */
export function initBooking() {
  "use strict";

  var form = document.getElementById("bookingForm");
  if (!form) return;

  /* ---------- settings (edit these) ---------- */
  var WHATSAPP = "919567044401";
  var ADDRESS = "LP One, Level 2, Venture Arcade, Mavoor Road, Thondayad, Kozhikode, Kerala 673016";
  // prices in ₹; null shows "Quoted on request". Conference rooms are charged per hour.
  var PRICES = { "day-pass": null, "conference-rooms": 300, "tour": 0 };
  var OPEN = 9, CLOSE = 18;                 // front desk 9 am – 6 pm
  var TOUR_SLOTS = ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
  var DAYS_AHEAD = 60;                      // how far ahead people can book

  var TYPES = {
    "day-pass":            { title: "Day Pass", img: "day-pass", people: [1, 10, 1], unit: ["pass", "passes"], hint: "One pass per person." },
    "conference-rooms":    { title: "Conference Room", img: "conference-rooms", people: [2, 16, 6], unit: ["attendee", "attendees"], hint: "How many people will attend?" },
    "tour":                { title: "Free tour", img: "private-offices", people: [1, 5, 1], unit: ["visitor", "visitors"], hint: "Who's coming to see the space?" }
  };

  /* ---------- state ---------- */
  var state = { step: 1, type: null, space: null, date: null, time: null, hours: 1, people: 1 };
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var lastDay = new Date(today); lastDay.setDate(lastDay.getDate() + DAYS_AHEAD);
  var viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var fmtDate = function (d) { return DAYS[d.getDay()] + ", " + d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); };
  var fmtTime = function (t) { var h = +t.split(":")[0]; return (h % 12 || 12) + ":00 " + (h < 12 ? "am" : "pm"); };

  /* ---------- availability ----------
     Conference room: real bookings from the API (GET /api/availability), refreshed every minute.
     Day pass and tours: sample data (deterministic, so it doesn't change on reload). */
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) | 0; } return Math.abs(h); }
  var room = { busy: {}, loadedAt: 0, loading: null };
  function loadRoom(force) {
    var base = window.LPLeads && window.LPLeads.apiBase && window.LPLeads.apiBase();
    if (!base) return Promise.resolve();
    if (room.loading) return room.loading;
    if (!force && Date.now() - room.loadedAt < 60000) return Promise.resolve();
    room.loading = fetch(base + "/api/availability?start=" + iso(today) + "&days=" + (DAYS_AHEAD + 1))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        var busy = {};
        data.busy.forEach(function (b) { (busy[b.date] = busy[b.date] || []).push([b.start, b.end]); });
        room.busy = busy;
        room.loadedAt = Date.now();
        if (state.type === "conference-rooms" && state.step === 2) {
          if (state.time && slotTaken(state.date, state.time)) state.time = null;
          calendar(); times(); summary();
        }
      })
      .catch(function () { /* offline: the server still checks when the request is sent */ })
      .then(function () { room.loading = null; });
    return room.loading;
  }
  function dayStatus(d) {
    if (d < today || d > lastDay || d.getDay() === 0) return "off";          // past, too far, Sunday
    var k = iso(d);
    if (state.type === "conference-rooms") {
      var free = ROOM_SLOTS.filter(function (s) { return !slotTaken(d, s); }).length;
      return free === 0 ? "off" : free <= 3 ? "few" : "free";
    }
    if (state.type === "day-pass") return hash(k + "desk") % 6 === 0 ? "few" : "free";
    // tour: "few" when most slots are gone
    var taken = TOUR_SLOTS.filter(function (s) { return slotTaken(d, s); }).length;
    return taken >= TOUR_SLOTS.length ? "off" : taken >= 4 ? "few" : "free";
  }
  function slotTaken(d, slot) {
    var now = new Date(), h = +slot.split(":")[0];
    if (iso(d) === iso(now) && h <= now.getHours()) return true;  // already passed today
    if (state.type === "conference-rooms") {
      return (room.busy[iso(d)] || []).some(function (b) { return h >= b[0] && h < b[1]; });
    }
    return hash(iso(d) + slot) % 4 === 0;
  }
  var ROOM_SLOTS = [];
  for (var hr = OPEN; hr < CLOSE; hr++) ROOM_SLOTS.push(pad(hr) + ":00");
  // longest booking that fits from a start time: until closing or the next booked hour
  function maxHours(d, start) {
    var h = +start.split(":")[0], n = 0;
    while (h + n < CLOSE && (n === 0 || !slotTaken(d, pad(h + n) + ":00"))) n++;
    return n;
  }
  function endTime() { return pad(+state.time.split(":")[0] + state.hours) + ":00"; }

  /* ---------- banner follows the chosen space ----------
     Crossfades the hero photo to that space and plays its page video
     (assets/video/pages/<slug>.mp4). Photos only for reduced motion / Save-Data. */
  var heroMedia = $(".page-booking .hero__media");
  var heroSub = $(".page-booking .page-hero__sub");
  var heroSubDefault = heroSub ? heroSub.textContent : "";
  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
                 !(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")));
  var heroSlug = null, heroVid = null;

  function heroSlugFor() {
    if (!state.type) return null;
    if (state.type !== "tour") return state.type;
    return state.space && state.space !== "not-sure" ? state.space : "private-offices";
  }
  function hero() {
    var slug = heroSlugFor();
    if (heroSub) heroSub.textContent = state.type ? titleText() : heroSubDefault;
    if (!heroMedia || !slug || slug === heroSlug) return;
    heroSlug = slug;

    // photo: new slide on top, fade it in, drop the old ones afterwards
    var slide = document.createElement("div");
    slide.className = "hero__slide";
    slide.style.backgroundImage = "url('/assets/video/pages/" + slug + ".jpg')";
    var olds = $$(".hero__slide", heroMedia);
    heroMedia.insertBefore(slide, heroVid || null);
    var img = new Image();
    img.onload = img.onerror = function () {
      requestAnimationFrame(function () {
        slide.classList.add("is-active");
        olds.forEach(function (o) { o.classList.remove("is-active"); });
        setTimeout(function () { olds.forEach(function (o) { o.remove(); }); }, 1500);
      });
    };
    img.src = "/assets/video/pages/" + slug + ".jpg";

    // video: swap source, show it once it can play
    if (!motionOk) return;
    if (!heroVid) {
      heroVid = document.createElement("video");
      heroVid.className = "bk-hero-video";
      heroVid.muted = true; heroVid.loop = true; heroVid.playsInline = true;
      heroVid.setAttribute("playsinline", ""); heroVid.setAttribute("aria-hidden", "true");
      heroVid.disablePictureInPicture = true;
      heroMedia.appendChild(heroVid);
    }
    var v = heroVid, want = slug;
    v.classList.remove("is-on");
    setTimeout(function () {
      if (heroSlug !== want) return;                     // user already picked something else
      v.src = "/assets/video/pages/" + want + ".mp4";
      v.oncanplay = function () {
        if (heroSlug !== want) return;
        v.oncanplay = null;
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
        v.classList.add("is-on");
      };
    }, 350);
  }

  /* ---------- step 1: type ---------- */
  $$('input[name="type"]', form).forEach(function (r) {
    r.addEventListener("change", function () { setType(r.value); });
  });
  var spaceSel = $("#bk-space");
  spaceSel.addEventListener("change", function () { state.space = spaceSel.value; summary(); hero(); });

  function setType(t) {
    if (!TYPES[t]) return;
    state.type = t;
    var r = $('input[name="type"][value="' + t + '"]', form);
    if (r) r.checked = true;
    $(".bk-tour-space").hidden = t !== "tour";
    if (t === "tour") state.space = spaceSel.value;
    state.people = TYPES[t].people[2];      // each type starts at its own sensible default
    if (t === "conference-rooms") loadRoom();
    // a date chosen for another type may not be valid any more
    if (state.date && dayStatus(state.date) === "off") state.date = null;
    state.time = null;
    state.hours = 1;
    error(1, "");
    summary();
    hero();
  }

  /* ---------- step 2: calendar + time ---------- */
  $$("[data-cal]", form).forEach(function (b) {
    b.addEventListener("click", function () {
      viewMonth.setMonth(viewMonth.getMonth() + +b.getAttribute("data-cal"));
      calendar();
    });
  });

  function calendar() {
    var grid = $("#bkCalGrid");
    var y = viewMonth.getFullYear(), m = viewMonth.getMonth();
    $("#bkCalMonth").textContent = MONTHS[m] + " " + y;
    $('[data-cal="-1"]', form).disabled = y === today.getFullYear() && m === today.getMonth();
    $('[data-cal="1"]', form).disabled = new Date(y, m + 1, 1) > lastDay;

    var first = new Date(y, m, 1);
    var lead = (first.getDay() + 6) % 7;                 // Monday-first grid
    var days = new Date(y, m + 1, 0).getDate();
    var html = "";
    for (var i = 0; i < lead; i++) html += '<span class="bk-day is-blank"></span>';
    for (var d = 1; d <= days; d++) {
      var date = new Date(y, m, d);
      var st = dayStatus(date);
      var sel = state.date && iso(state.date) === iso(date);
      html += '<button type="button" class="bk-day is-' + st + (sel ? " is-selected" : "") +
        (iso(date) === iso(today) ? " is-today" : "") + '" data-date="' + iso(date) + '"' +
        (st === "off" ? " disabled" : "") + ' aria-pressed="' + sel + '" aria-label="' + fmtDate(date) +
        (st === "off" ? ", unavailable" : st === "few" ? ", filling up" : ", available") + '">' + d + "</button>";
    }
    grid.innerHTML = html;
    $$("button[data-date]", grid).forEach(function (b) {
      b.addEventListener("click", function () {
        var p = b.getAttribute("data-date").split("-");
        state.date = new Date(+p[0], +p[1] - 1, +p[2]);
        state.time = null;
        error(2, "");
        calendar(); times(); summary();
      });
    });
  }

  function times() {
    var box = $("#bkTime");
    if (!state.date) { box.innerHTML = '<p class="bk-time__hint">Choose a date to see times.</p>'; return; }
    if (state.type === "conference-rooms") { roomTimes(box); return; }
    if (state.type !== "tour") {
      state.time = "full";
      var st = dayStatus(state.date);
      box.innerHTML = '<div class="bk-fullday">' +
        '<strong>Full day · ' + fmtTime(pad(OPEN) + ":00") + " – " + fmtTime(pad(CLOSE) + ":00") + "</strong>" +
        "<span>" + (st === "few" ? "Filling up — book soon." : "Available on this day.") + "</span></div>";
      return;
    }
    var html = '<p class="bk-time__label">Choose a time for your tour (about 20 minutes)</p><div class="bk-slots">';
    TOUR_SLOTS.forEach(function (s) {
      var taken = slotTaken(state.date, s);
      html += '<button type="button" class="bk-slot' + (state.time === s ? " is-selected" : "") + '" data-slot="' + s + '"' +
        (taken ? " disabled" : "") + ' aria-pressed="' + (state.time === s) + '">' + fmtTime(s) + (taken ? " <small>booked</small>" : "") + "</button>";
    });
    box.innerHTML = html + "</div>";
    $$("[data-slot]", box).forEach(function (b) {
      b.addEventListener("click", function () { state.time = b.getAttribute("data-slot"); error(2, ""); times(); summary(); });
    });
  }

  function roomTimes(box) {
    var html = '<p class="bk-time__label">Choose a start time (₹' + PRICES["conference-rooms"] + ' per hour)</p><div class="bk-slots">';
    ROOM_SLOTS.forEach(function (s) {
      var taken = slotTaken(state.date, s);
      html += '<button type="button" class="bk-slot' + (state.time === s ? " is-selected" : "") + '" data-slot="' + s + '"' +
        (taken ? " disabled" : "") + ' aria-pressed="' + (state.time === s) + '">' + fmtTime(s) + (taken ? " <small>booked</small>" : "") + "</button>";
    });
    html += "</div>";
    if (state.time) {
      var max = maxHours(state.date, state.time);
      if (state.hours > max) state.hours = max;
      html += '<div class="bk-people bk-hours"><span id="bkHoursLabel">How many hours?</span>' +
        '<div class="bk-counter" role="group" aria-labelledby="bkHoursLabel">' +
        '<button type="button" data-hours="-1" aria-label="One hour less"' + (state.hours <= 1 ? " disabled" : "") + '>−</button>' +
        '<output aria-live="polite">' + state.hours + '</output>' +
        '<button type="button" data-hours="1" aria-label="One hour more"' + (state.hours >= max ? " disabled" : "") + '>+</button></div>' +
        '<small>' + fmtTime(state.time) + ' – ' + fmtTime(endTime()) + (max < CLOSE - +state.time.split(":")[0] ? ' · booked after ' + fmtTime(pad(+state.time.split(":")[0] + max) + ":00") : "") + '</small></div>';
    }
    box.innerHTML = html;
    $$("[data-slot]", box).forEach(function (b) {
      b.addEventListener("click", function () { state.time = b.getAttribute("data-slot"); error(2, ""); times(); summary(); });
    });
    $$("[data-hours]", box).forEach(function (b) {
      b.addEventListener("click", function () { state.hours += +b.getAttribute("data-hours"); times(); summary(); });
    });
  }

  /* ---------- step 3: people ---------- */
  $$("[data-people]", form).forEach(function (b) {
    b.addEventListener("click", function () {
      var p = TYPES[state.type || "day-pass"].people;
      state.people = Math.min(Math.max(state.people + +b.getAttribute("data-people"), p[0]), p[1]);
      people(); summary();
    });
  });
  function people() {
    var t = TYPES[state.type || "day-pass"];
    $("#bkPeople").textContent = state.people;
    $("#bkPeopleLabel").textContent = t.unit[1].charAt(0).toUpperCase() + t.unit[1].slice(1);
    $("#bkPeopleHint").textContent = t.hint + " (" + t.people[0] + "–" + t.people[1] + ")";
    $('[data-people="-1"]', form).disabled = state.people <= t.people[0];
    $('[data-people="1"]', form).disabled = state.people >= t.people[1];
  }

  /* ---------- summary card ---------- */
  function whenText() {
    if (!state.date) return "Date not chosen yet";
    if (state.type === "tour") return fmtDate(state.date) + (state.time ? " · " + fmtTime(state.time) : "");
    if (state.type === "conference-rooms") return fmtDate(state.date) + (state.time ? " · " + fmtTime(state.time) + " – " + fmtTime(endTime()) + " (" + hoursText() + ")" : "");
    return fmtDate(state.date) + " · " + fmtTime(pad(OPEN) + ":00") + " – " + fmtTime(pad(CLOSE) + ":00");
  }
  function hoursText() { return state.hours + (state.hours === 1 ? " hour" : " hours"); }
  function titleText() {
    if (!state.type) return "Choose a space";
    if (state.type !== "tour") return TYPES[state.type].title;
    var o = spaceSel.options[spaceSel.selectedIndex];
    return "Free tour · " + (o ? o.text : "");
  }
  function priceText() {
    if (!state.type) return "—";
    var p = PRICES[state.type];
    if (p === 0) return "Free";
    if (p == null) return "Quoted on request";
    if (state.type === "conference-rooms") return state.time ? "₹" + (p * state.hours).toLocaleString("en-IN") + " (" + hoursText() + " × ₹" + p.toLocaleString("en-IN") + ")" : "₹" + p.toLocaleString("en-IN") + " per hour";
    var total = state.type === "day-pass" ? p * state.people : p;
    return "₹" + total.toLocaleString("en-IN") + (state.type === "day-pass" && state.people > 1 ? " (" + state.people + " × ₹" + p.toLocaleString("en-IN") + ")" : "");
  }
  function peopleText() { var u = TYPES[state.type || "day-pass"].unit; return state.people + " " + (state.people === 1 ? u[0] : u[1]); }
  function summary() {
    $("#bkSumTitle").textContent = titleText();
    $("#bkSumDate").textContent = whenText();
    $("#bkSumPeople").textContent = peopleText();
    $("#bkSumPrice").textContent = priceText();
    var img = $("#bkSumImg");
    img.style.backgroundImage = state.type ? "url('/assets/img/cards/" + (state.type === "tour" && state.space && state.space !== "not-sure" ? state.space : TYPES[state.type].img) + ".jpg')" : "";
    img.classList.toggle("is-empty", !state.type);
  }

  /* ---------- validation ---------- */
  function error(step, msg) { var e = $('[data-error="' + step + '"]', form); if (e) e.textContent = msg; }
  function fieldOk(input) {
    var v = input.value.trim(), ok = !!v;
    if (input.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (input.type === "tel") ok = v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "").length === 10;
    input.closest(".field").classList.toggle("is-error", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  }
  $$("input[required]", form).forEach(function (i) {
    i.addEventListener("blur", function () { if (i.value) fieldOk(i); });
    i.addEventListener("input", function () { if (i.closest(".field").classList.contains("is-error")) fieldOk(i); });
  });

  function valid(step) {
    if (step === 1 && !state.type) { error(1, "Please choose what you'd like to book."); return false; }
    if (step === 2) {
      if (!state.date) { error(2, "Please pick a date."); return false; }
      if (state.type === "tour" && !state.time) { error(2, "Please pick a time for your tour."); return false; }
      if (state.type === "conference-rooms" && !state.time) { error(2, "Please pick a start time."); return false; }
    }
    if (step === 3) {
      var bad = $$("input[required]", form).filter(function (i) { return !fieldOk(i); });
      if (bad.length) { bad[0].focus(); return false; }
    }
    if (step === 4 && !$("#bkAgree").checked) { error(4, "Please tick the box to send your request."); return false; }
    return true;
  }

  /* ---------- review ---------- */
  function rows() {
    var v = function (id) { return $(id).value.trim(); };
    var r = [
      ["Booking", titleText()],
      ["When", whenText()],
      [TYPES[state.type].unit[1].charAt(0).toUpperCase() + TYPES[state.type].unit[1].slice(1), String(state.people)],
      ["Name", v("#bk-name")],
      ["Phone", v("#bk-phone")],
      ["Email", v("#bk-email")]
    ];
    if (v("#bk-company")) r.push(["Company", v("#bk-company")]);
    if (v("#bk-notes")) r.push(["Notes", v("#bk-notes")]);
    r.push(["Price", priceText()]);
    return r;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function review(target) {
    $(target).innerHTML = rows().map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("");
  }

  /* ---------- step navigation ---------- */
  var next = $("#bkNext"), back = $("#bkBack");
  function go(step) {
    state.step = step;
    $$(".bk-step", form).forEach(function (f) {
      var on = +f.getAttribute("data-step") === step;
      f.hidden = !on; f.classList.toggle("is-active", on);
    });
    $$("[data-step-dot]", form).forEach(function (li) {
      var n = +li.getAttribute("data-step-dot");
      li.classList.toggle("is-current", n === step);
      li.classList.toggle("is-done", n < step);
      if (n === step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    back.hidden = step === 1;
    next.innerHTML = step === 4 ? "Send booking request" : 'Continue <svg class="arrow" width="17" height="17" aria-hidden="true"><use href="#ic-arrow"/></svg>';
    if (step === 2 && state.type === "conference-rooms") loadRoom();
    if (step === 2) { if (state.date) viewMonth = new Date(state.date.getFullYear(), state.date.getMonth(), 1); calendar(); times(); }
    if (step === 3) people();
    if (step === 4) review("#bkReview");
    var t = $('[data-step="' + step + '"] .bk-step__title', form);
    if (t) t.focus({ preventScroll: true });
    var top = form.getBoundingClientRect().top + window.pageYOffset - 110;
    if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: "smooth" });
  }
  next.addEventListener("click", function () {
    if (!valid(state.step)) return;
    if (state.step < 4) go(state.step + 1); else confirm();
  });
  back.addEventListener("click", function () { if (state.step > 1) go(state.step - 1); });
  form.addEventListener("submit", function (e) { e.preventDefault(); next.click(); });

  /* ---------- confirmation ---------- */
  var ref = "", sending = false;
  function confirm() {
    if (sending) return;
    var d = state.date;
    ref = "LP-" + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" +
      (hash($("#bk-phone").value + Date.now()) % 9000 + 1000);

    // log the request in the owner's dashboard (FastAPI → PostgreSQL); WhatsApp stays as the quick follow-up
    var v = function (id) { var el = $(id); return el ? el.value.trim() : ""; };
    var trap = form.elements.website;
    var isRoom = state.type === "conference-rooms";
    var lead = {
      type: state.type === "tour" ? "Free tour" : TYPES[state.type].title.replace(/ · .*/, ""),
      ref: ref,
      name: v("#bk-name"), phone: v("#bk-phone"), email: v("#bk-email"), company: v("#bk-company"),
      space: titleText(),
      date: iso(d),
      time: state.type === "tour" ? fmtTime(state.time) : isRoom ? fmtTime(state.time) + " – " + fmtTime(endTime()) + " (" + hoursText() + ")" : "Full day " + fmtTime(pad(OPEN) + ":00") + " – " + fmtTime(pad(CLOSE) + ":00"),
      people: state.people + " " + TYPES[state.type].unit[state.people === 1 ? 0 : 1],
      message: v("#bk-notes"),
      website: trap ? trap.value : ""
    };
    if (isRoom) { lead.start_hour = +state.time.split(":")[0]; lead.hours = state.hours; }

    if (!isRoom || !window.LPLeads || !window.LPLeads.sendNow) {
      done(window.LPLeads && window.LPLeads.send(lead));
      return;
    }
    // room bookings wait for the server, which refuses an hour someone else just took
    sending = true;
    next.disabled = true;
    next.textContent = "Checking the room…";
    window.LPLeads.sendNow(lead).then(function (res) {
      sending = false;
      next.disabled = false;
      next.innerHTML = "Send booking request";
      if (res.result === "taken") {
        state.time = null;
        loadRoom(true);
        go(2);
        error(2, res.message || "Sorry, that time was just booked. Please pick another time.");
        return;
      }
      if (res.result === "invalid") { error(4, res.message || "Please check your details and try again."); return; }
      done(res.result !== "off");
    });
  }

  function done(tracked) {
    $("#bkRef").textContent = ref;
    review("#bkDoneReview");
    var msg = "Hi LP One, I'd like to book:\n" + rows().map(function (r) { return r[0] + ": " + r[1]; }).join("\n") + "\nReference: " + ref;
    $("#bkWhatsApp").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
    var note = $("#bkTracked");
    if (note) note.hidden = !tracked;
    $$(".bk-step, .bk-steps, .bk-actions", form).forEach(function (el) { el.hidden = true; });
    var box = $("#bkDone");
    box.hidden = false;
    box.focus({ preventScroll: true });
    window.scrollTo({ top: form.getBoundingClientRect().top + window.pageYOffset - 110, behavior: "smooth" });
  }

  $("#bkIcs").addEventListener("click", function () {
    var d = state.date, s, e;
    var stamp = function (dt) { return dt.getFullYear() + pad(dt.getMonth() + 1) + pad(dt.getDate()) + "T" + pad(dt.getHours()) + pad(dt.getMinutes()) + "00"; };
    if (state.type === "conference-rooms") {
      var sh = +state.time.split(":")[0];
      s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), sh, 0);
      e = new Date(d.getFullYear(), d.getMonth(), d.getDate(), sh + state.hours, 0);
    } else if (state.type === "tour") {
      var h = +state.time.split(":")[0];
      s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, 0);
      e = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, 30);
    } else {
      s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), OPEN, 0);
      e = new Date(d.getFullYear(), d.getMonth(), d.getDate(), CLOSE, 0);
    }
    var ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LP One//Booking//EN", "BEGIN:VEVENT",
      "UID:" + ref + "@lpone.in", "DTSTAMP:" + stamp(new Date()), "DTSTART:" + stamp(s), "DTEND:" + stamp(e),
      "SUMMARY:" + titleText() + " – LP One (request " + ref + ")",
      "LOCATION:" + ADDRESS.replace(/,/g, "\\,"),
      "DESCRIPTION:Booking request " + ref + " – awaiting confirmation from LP One. Call +91 9567 0444 01.",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "lp-one-" + ref + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
  });

  $("#bkAgain").addEventListener("click", function () {
    $("#bkDone").hidden = true;
    $$(".bk-steps, .bk-actions", form).forEach(function (el) { el.hidden = false; });
    $("#bkAgree").checked = false;
    state.date = null; state.time = null;
    go(1);
  });

  /* ---------- links to this same page (e.g. the "Book a room" band) switch in place ---------- */
  $$('a[href*="booking/?"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var u = new URL(a.href, location.href);
      if (u.pathname !== location.pathname) return;            // another page: follow normally
      e.preventDefault();
      if ($("#bkDone").hidden === false) $("#bkAgain").click();  // finished booking -> start a new one
      var t = u.searchParams.get("type");
      if (u.searchParams.get("space")) spaceSel.value = u.searchParams.get("space");
      if (t) setType(t);
      if (state.step !== 1) go(1); else { var top = form.getBoundingClientRect().top + window.pageYOffset - 110; window.scrollTo({ top: top, behavior: "smooth" }); }
      history.replaceState(null, "", u.pathname + u.search);
    });
  });

  /* ---------- start: ?type=day-pass | conference-rooms | tour&space=… ---------- */
  var q = new URLSearchParams(location.search);
  if (q.get("space") && $('option[value="' + q.get("space") + '"]', spaceSel)) spaceSel.value = q.get("space");
  var qType = q.get("type") === "conference-day-pass" ? "conference-rooms" : q.get("type");   // old links
  if (qType) setType(qType);
  summary();
  times();
}
