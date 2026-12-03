/* =========================================================
   LP One — interactions
   Vanilla JS, no dependencies. respects prefers-reduced-motion
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Header state ---------- */
  var header = $("#siteHeader");
  var toTop  = $("#toTop");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-stuck", y > 24);
    if (toTop) toTop.classList.toggle("is-visible", y > 560);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = $("#navToggle");
  var nav    = $("#mainNav");
  var backdrop = $("#navBackdrop");

  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    if (backdrop) {
      backdrop.hidden = false;
      backdrop.classList.toggle("is-open", open);
    }
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    // lock scroll on <html>, not <body>: overflow on body turns it into a scroll container and un-sticks the header
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open && backdrop) setTimeout(function () { backdrop.hidden = true; }, 400);
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
  }
  if (backdrop) backdrop.addEventListener("click", function () { setNav(false); });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setNav(false);
  });

  /* dropdown accordions (mobile) */
  $$(".nav__item.has-drop > .nav__link").forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (window.innerWidth > 940) return;           // desktop: let it navigate
      var item = link.parentElement;
      var open = item.classList.contains("is-open");
      $$(".nav__item.is-open").forEach(function (i) { i.classList.remove("is-open"); });
      if (!open) {
        e.preventDefault();
        item.classList.add("is-open");
        link.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* close the panel when a link inside is chosen */
  $$(".nav a").forEach(function (a) {
    a.addEventListener("click", function () {
      if (window.innerWidth <= 940) setNav(false);
    });
  });

  /* ---------- Homepage chrome over the hero ----------
     The top bar + header float over the full-screen hero; the hero pulls itself up by
     their combined height (the top bar wraps to 2–3 lines on phones, so measure it). */
  if (document.body.classList.contains("has-hero")) {
    var topbarEl = $(".topbar");
    var setChrome = function () {
      // the header shrinks once stuck, so use its full design height (+1px border), not offsetHeight
      var headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 76;
      var h = (topbarEl ? topbarEl.offsetHeight : 0) + headerH + 1;
      document.documentElement.style.setProperty("--chrome-h", h + "px");
    };
    setChrome();
    window.addEventListener("resize", setChrome);
    window.addEventListener("load", setChrome);
  }

  /* ---------- Hero rotating word ---------- */
  var rotator = $("#heroRotator");
  if (rotator && !reduceMotion) {
    var words = $$("em", rotator), wi = 0;
    if (words.length > 1) {
      setInterval(function () {
        if (document.hidden) return;
        var out = words[wi];
        wi = (wi + 1) % words.length;
        out.classList.remove("is-on");
        out.classList.add("is-out");
        words[wi].classList.remove("is-out");
        words[wi].classList.add("is-on");
        setTimeout(function () { out.classList.remove("is-out"); }, 600);
      }, 2600);
    }
  }

  /* ---------- Hero slider ---------- */
  var slides = $$(".hero__slide");
  var dots   = $$("#heroDots button");
  var heroIndex = 0, heroTimer = null;

  function showHero(i) {
    if (!slides.length) return;
    heroIndex = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle("is-active", n === heroIndex); });
    dots.forEach(function (d, n) { d.setAttribute("aria-selected", String(n === heroIndex)); });
  }

  function startHero() {
    if (reduceMotion || slides.length < 2) return;
    stopHero();
    heroTimer = setInterval(function () { showHero(heroIndex + 1); }, 6000);
  }
  function stopHero() { if (heroTimer) { clearInterval(heroTimer); heroTimer = null; } }

  dots.forEach(function (d, n) {
    d.addEventListener("click", function () { showHero(n); startHero(); });
  });

  var heroEl = $(".hero");
  var heroVideo = initHeroVideo();

  if (heroVideo) {
    // video mode: the dots now pick clips, the image slider stays still underneath
    dots.forEach(function (d, n) {
      var fresh = d.cloneNode(true);           // drop the slider's click handler
      d.parentNode.replaceChild(fresh, d);
      dots[n] = fresh;
    });
    heroVideo.onClipChange = function (n) {
      dots.forEach(function (d, k) { d.setAttribute("aria-selected", String(k === n)); });
    };
    heroVideo.setDots(dots);
    if (heroVideo.single) { var dotsWrap = $("#heroDots"); if (dotsWrap) dotsWrap.style.display = "none"; }
    showHero(0);
  } else {
    if (heroEl) {
      heroEl.addEventListener("mouseenter", stopHero);
      heroEl.addEventListener("mouseleave", startHero);
      document.addEventListener("visibilitychange", function () {
        document.hidden ? stopHero() : startHero();
      });
    }
    showHero(0);
    startHero();
  }

  /* ---------- Hero video banner ----------
     Plays the clips listed in #heroVideo[data-clips] one after another with a crossfade,
     using two <video> elements so the next clip is buffered before it is shown.
     Skipped (images stay) for reduced motion, Save-Data, or browsers without MP4 support. */
  function initHeroVideo() {
    var wrap = $("#heroVideo");
    if (!wrap || reduceMotion) return null;
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""))) return null;

    var clips;
    try { clips = JSON.parse(wrap.getAttribute("data-clips")); } catch (e) { return null; }
    var vids = $$("video", wrap);
    if (!clips || !clips.length || vids.length < 2) return null;
    if (!vids[0].canPlayType || !vids[0].canPlayType('video/mp4; codecs="avc1.42E01E"')) return null;

    var toggle = $("#heroToggle");
    var FADE = 1.0;                 // seconds of overlap between clips
    var cur = 0, front = 0, paused = false, inView = true, switching = false;
    var single = clips.length === 1;          // one pre-edited loop file: use the native loop
    var api = { onClipChange: null, setDots: setDots, single: single };

    // Size + place a video so the cropped area of its frame covers the hero.
    function fit(v, clip) {
      var W = wrap.clientWidth, H = wrap.clientHeight;
      var vw = v.videoWidth || 1280, vh = v.videoHeight || 720;
      var c = clip.crop || [0, 0, 0, 0];   // top right bottom left
      var cw = vw * (1 - c[1] - c[3]), ch = vh * (1 - c[0] - c[2]);
      var s = Math.max(W / cw, H / ch);
      v.style.width  = (vw * s) + "px";
      v.style.height = (vh * s) + "px";
      v.style.left = ((W - cw * s) / 2 - c[3] * vw * s) + "px";
      v.style.top  = ((H - ch * s) / 2 - c[0] * vh * s) + "px";
    }

    function load(v, n) {
      var clip = clips[n];
      v._clip = clip;
      v._index = n;
      v.preload = "auto";
      v.src = clip.src + (clip.start ? "#t=" + clip.start : "");
      v.load();
    }

    function playFront() {
      var v = vids[front];
      if (paused || !inView || document.hidden) return;
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked — images remain */ });
    }

    function show(n) {
      // bring clip n to the front, fading out whatever was showing
      var next = vids[1 - front];
      if (next._index !== n) load(next, n);
      var go = function () {
        fit(next, next._clip);
        if (next._clip.start && next.currentTime < next._clip.start) next.currentTime = next._clip.start;
        var old = vids[front];
        front = 1 - front;
        cur = n;
        next.classList.add("is-on");
        old.classList.remove("is-on");
        wrap.classList.add("is-ready");
        if (api.onClipChange) api.onClipChange(cur);
        playFront();
        setTimeout(function () {
          old.pause();
          switching = false;
          if (!single) load(old, (cur + 1) % clips.length);   // buffer the following clip
        }, FADE * 1000 + 100);
      };
      switching = true;
      if (next.readyState >= 3) go();
      else next.addEventListener("canplay", function h() { next.removeEventListener("canplay", h); go(); });
    }

    vids.forEach(function (v) {
      v.muted = true;                           // required for autoplay
      v.loop = single;
      v.addEventListener("timeupdate", function () {
        if (single || v !== vids[front] || switching || !v.duration) return;
        if (v.duration - v.currentTime <= FADE) show((cur + 1) % clips.length);
      });
      v.addEventListener("ended", function () {
        if (!single && v === vids[front] && !switching) show((cur + 1) % clips.length);
      });
      v.addEventListener("loadedmetadata", function () { if (v._clip) fit(v, v._clip); });
      v.addEventListener("error", function () {
        // a clip failed: skip it, and give up on video entirely if nothing has played yet
        if (!wrap.classList.contains("is-ready")) { wrap.remove(); if (toggle) toggle.hidden = true; }
      });
    });

    function setPaused(p) {
      paused = p;
      if (toggle) {
        toggle.setAttribute("aria-pressed", String(p));
        toggle.setAttribute("aria-label", p ? "Play background video" : "Pause background video");
      }
      p ? vids[front].pause() : playFront();
    }

    function setDots(list) {
      if (!list.length) return;               // pages without hero dots (inner pages)
      list.forEach(function (d, n) {
        if (n >= clips.length) { d.hidden = true; return; }
        d.setAttribute("aria-label", "Video " + (n + 1));
        d.addEventListener("click", function () { if (n !== cur && !switching) show(n); });
      });
      // add dots if there are more clips than image slides
      for (var k = list.length; k < clips.length; k++) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", "false");
        b.setAttribute("aria-label", "Video " + (k + 1));
        (function (n) { b.addEventListener("click", function () { if (n !== cur && !switching) show(n); }); })(k);
        list[0].parentNode.appendChild(b);
        list.push(b);
      }
    }

    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener("click", function () { setPaused(!paused); });
    }

    // don't burn CPU/battery when the hero is off-screen or the tab is hidden
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        inView ? playFront() : vids[front].pause();
      }, { threshold: 0.05 }).observe(wrap);
    }
    document.addEventListener("visibilitychange", function () {
      document.hidden ? vids[front].pause() : playFront();
    });

    var resizeRaf;
    window.addEventListener("resize", function () {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(function () {
        vids.forEach(function (v) { if (v._clip) fit(v, v._clip); });
      });
    });

    // start: the first clip loads into the back element, then fades in over the poster image
    front = 1;
    show(0);
    return api;
  }

  /* ---------- Ambient section videos (workspace cards, features band) ----------
     <video data-ambient data-src="…">: the file is fetched only when the video comes near
     the screen. Card clips play on hover (mouse) or while on screen (touch); other ambient
     videos play while on screen. Nothing loads for reduced motion / Save-Data. */
  (function initAmbient() {
    var list = $$("video[data-ambient]");
    if (!list.length) return;
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var saveData = conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""));
    if (reduceMotion || saveData || !("IntersectionObserver" in window)) {
      document.documentElement.classList.add("no-ambient");
      return;                                  // photos / poster stay as they are
    }
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function load(v) {
      if (v.getAttribute("src")) return;
      v.muted = true;
      v.preload = "auto";
      v.src = v.getAttribute("data-src");
    }
    function play(v) {
      if (document.hidden) return;
      load(v);
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    list.forEach(function (v) {
      v.muted = true;
      v.addEventListener("playing", function () { v.classList.add("is-playing"); });
      v.addEventListener("pause", function () { v.classList.remove("is-playing"); });
      v.addEventListener("error", function () { v.classList.remove("is-playing"); });
    });

    // 1) fetch files shortly before they scroll into view
    var loader = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { load(e.target); loader.unobserve(e.target); } });
    }, { rootMargin: "300px 0px" });
    list.forEach(function (v) { loader.observe(v); });

    // 2) play/pause
    var hoverCards = [], inView = [];
    list.forEach(function (v) {
      var card = v.closest(".card");
      if (card && canHover) hoverCards.push({ v: v, card: card });
      else inView.push(v);
    });

    hoverCards.forEach(function (h) {
      var on = function () { play(h.v); };
      var off = function () { h.v.pause(); };
      h.card.addEventListener("mouseenter", on);
      h.card.addEventListener("mouseleave", off);
      h.card.addEventListener("focusin", on);
      h.card.addEventListener("focusout", function (e) { if (!h.card.contains(e.relatedTarget)) off(); });
    });

    var visible = new Set();
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        // cards need to be mostly on screen; a background band only needs to show a little
        var enough = v.closest(".card") ? e.intersectionRatio >= 0.6 : e.isIntersecting;
        if (enough) { visible.add(v); play(v); } else { visible.delete(v); v.pause(); }
      });
    }, { threshold: [0, 0.15, 0.6] });
    inView.forEach(function (v) { watcher.observe(v); });

    document.addEventListener("visibilitychange", function () {
      list.forEach(function (v) { if (document.hidden) v.pause(); });
      if (!document.hidden) visible.forEach(play);
    });
  })();

  /* ---------- Scroll reveal ---------- */
  var revealables = $$("[data-reveal]");
  if (revealables.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealables.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      revealables.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Number counters ---------- */
  var counters = $$(".count");
  function runCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduceMotion) { el.textContent = target; return; }
    var start = null, dur = 1400;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(runCount);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { runCount(entry.target); cio.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (c) { cio.observe(c); });
    }
  }

  /* ---------- Testimonials ---------- */
  var track = $("#quotesTrack");
  if (track) {
    var quotes  = $$(".quote", track);
    var dotWrap = $("#quoteDots");
    var qIndex  = 0, qTimer = null;

    quotes.forEach(function (_, n) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Testimonial " + (n + 1));
      if (n === 0) b.className = "is-active";
      b.addEventListener("click", function () { goQuote(n); restartQuotes(); });
      dotWrap.appendChild(b);
    });
    var qDots = $$("button", dotWrap);

    function goQuote(i) {
      qIndex = (i + quotes.length) % quotes.length;
      track.style.transform = "translateX(-" + qIndex * 100 + "%)";
      qDots.forEach(function (d, n) { d.classList.toggle("is-active", n === qIndex); });
    }
    function restartQuotes() {
      if (qTimer) clearInterval(qTimer);
      if (!reduceMotion) qTimer = setInterval(function () { goQuote(qIndex + 1); }, 7000);
    }

    var prev = $("#quotePrev"), next = $("#quoteNext");
    if (prev) prev.addEventListener("click", function () { goQuote(qIndex - 1); restartQuotes(); });
    if (next) next.addEventListener("click", function () { goQuote(qIndex + 1); restartQuotes(); });

    /* swipe support */
    var x0 = null;
    track.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) { goQuote(qIndex + (dx < 0 ? 1 : -1)); restartQuotes(); }
      x0 = null;
    }, { passive: true });

    var quotesBox = $(".quotes");
    if (quotesBox) {
      quotesBox.addEventListener("mouseenter", function () { if (qTimer) clearInterval(qTimer); });
      quotesBox.addEventListener("mouseleave", restartQuotes);
    }
    restartQuotes();
  }

  /* ---------- Links that pre-pick a workspace in the enquiry form ---------- */
  $$("a[data-workspace]").forEach(function (a) {
    a.addEventListener("click", function () {
      var sel = $("#f-space");
      if (sel) sel.value = a.getAttribute("data-workspace");
    });
  });

  /* ---------- Enquiry form ---------- */
  var form = $("#enquiryForm");
  if (form) {
    var success = $("#formSuccess");

    function fieldOf(input) { return input.closest(".field"); }

    function validate(input) {
      var v = (input.value || "").trim();
      var ok = true;
      if (input.hasAttribute("required") && !v) ok = false;
      if (ok && input.type === "email" && v) ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if (ok && input.type === "tel" && v) {
        var digits = v.replace(/\D/g, "");
        ok = digits.length >= 10 && digits.length <= 15;
      }
      fieldOf(input).classList.toggle("is-error", !ok);
      return ok;
    }

    $$("input, select, textarea", form).forEach(function (input) {
      input.addEventListener("blur", function () { if (input.value) validate(input); });
      input.addEventListener("input", function () {
        var f = fieldOf(input);
        if (f.classList.contains("is-error")) validate(input);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = $$("input[required], select[required], textarea[required]", form);
      var valid = true;
      fields.forEach(function (f) { if (!validate(f)) valid = false; });

      if (!valid) {
        var firstBad = $(".field.is-error input, .field.is-error select", form);
        if (firstBad) firstBad.focus();
        return;
      }

      /* Static site: hand the payload to your form endpoint here.
         e.g. fetch("https://formspree.io/f/XXXX", { method:"POST", body:new FormData(form), ... }) */
      form.classList.add("is-hidden");
      if (success) success.classList.add("is-visible");
    });
  }

  /* ---------- Footer year ---------- */
  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Highlight nav section while scrolling ---------- */
  var sections = ["about", "workspaces", "features", "testimonials", "location"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        $$(".nav__link").forEach(function (l) {
          var href = l.getAttribute("href") || "";
          l.classList.toggle("is-active", href === "#" + entry.target.id);
        });
      });
    }, { threshold: 0.4 });
    sections.forEach(function (s) { nio.observe(s); });
  }
})();
