// Ported from the static site (rebuild/). Markup classes match app/globals.css.
export default function Sprite() {
  return (
    <>
      <svg xmlns="http://www.w3.org/2000/svg" style={{ "display": "none" } as React.CSSProperties} aria-hidden="true" focusable="false">
        <defs>
          <g id="i-base" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"></g>
        </defs>
        <symbol id="ic-phone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z" /></symbol>
        <symbol id="ic-mail" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3.5 7.5l8.5 6 8.5-6" /></symbol>
        <symbol id="ic-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" /></symbol>
        <symbol id="ic-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.2l3.2 2" /></symbol>
        <symbol id="ic-calendar" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></symbol>
        <symbol id="ic-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></symbol>
        <symbol id="ic-arrow-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></symbol>
        <symbol id="ic-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 12.5l5 5 10-11" /></symbol>
        <symbol id="ic-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></symbol>
        <symbol id="ic-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></symbol>
        <symbol id="ic-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5" /><path d="M6 11l6-6 6 6" /></symbol>
        <symbol id="ic-star" viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="currentColor" /></symbol>
        <symbol id="ic-quote" viewBox="0 0 24 24"><path d="M9.5 5.5C6.4 7 4.5 9.9 4.5 13.4c0 3 1.7 5.1 4.1 5.1 2.1 0 3.6-1.5 3.6-3.5s-1.4-3.4-3.3-3.4c-.4 0-.8.1-1 .2.4-1.7 1.9-3.3 3.9-4.3zm9 0c-3.1 1.5-5 4.4-5 7.9 0 3 1.7 5.1 4.1 5.1 2.1 0 3.6-1.5 3.6-3.5s-1.4-3.4-3.3-3.4c-.4 0-.8.1-1 .2.4-1.7 1.9-3.3 3.9-4.3z" fill="currentColor" /></symbol>

        {/* workspace icons */}
        <symbol id="ic-desk" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h18" /><path d="M4 8v11M20 8v11" /><path d="M8 8V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V8" /><path d="M3 14h8" /></symbol>
        <symbol id="ic-office" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2" /><path d="M8 8h3M8 12h3M8 16h3M15 8h1.5M15 12h1.5M15 16h1.5" /></symbol>
        <symbol id="ic-laptop" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="11" rx="1.6" /><path d="M2.5 19.5h19" /></symbol>
        <symbol id="ic-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.2 2.4 3.3 5.3 3.3 8.5S14.2 18.1 12 20.5c-2.2-2.4-3.3-5.3-3.3-8.5S9.8 5.9 12 3.5z" /></symbol>
        <symbol id="ic-meeting" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M7.5 10.5h4M7.5 13.5h6" /><path d="M15.5 10.5h1.5" /></symbol>
        <symbol id="ic-handshake" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5l4-2 5 2 5-2 4 2" /><path d="M7 7.5v7.2a2 2 0 0 0 3.5 1.3l1.5-1.5 1.5 1.5a2 2 0 0 0 3.5-1.3V7.5" /></symbol>

        {/* amenity icons */}
        <symbol id="ic-wifi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 8.7a15 15 0 0 1 19 0" /><path d="M6 12.3a10 10 0 0 1 12 0" /><path d="M9.3 15.8a5 5 0 0 1 5.4 0" /><circle cx="12" cy="19.2" r="1.2" fill="currentColor" stroke="none" /></symbol>
        <symbol id="ic-cctv" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="6.5" width="12.5" height="6.5" rx="2" /><path d="M15 9.2l6-2.2v6.4l-6-2.2z" /><path d="M7 13v3.5" /><path d="M4.5 20.5h6" /></symbol>
        <symbol id="ic-game" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7.5" width="20" height="10" rx="5" /><path d="M7.5 11v3M6 12.5h3" /><circle cx="16" cy="11.5" r="1" /><circle cx="18.3" cy="14" r="1" /></symbol>
        <symbol id="ic-prayer" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 20V11.5a7.5 7.5 0 0 1 15 0V20" /><path d="M12 4v2.6" /><path d="M2.5 20h19" /><path d="M9.5 20v-3.8a2.5 2.5 0 0 1 5 0V20" /></symbol>
        <symbol id="ic-bell" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 20h17" /><path d="M5.5 17.5a6.5 6.5 0 0 1 13 0z" /><path d="M12 6.5V8.6" /><circle cx="12" cy="5" r="1.4" /></symbol>
        <symbol id="ic-coffee" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h12v5.5A5 5 0 0 1 11 19.5h-2A5 5 0 0 1 4 14.5z" /><path d="M16 10.5h1.8a2.5 2.5 0 0 1 0 5H16" /><path d="M7.5 3v2.2M11.5 3v2.2" /></symbol>
        <symbol id="ic-sparkle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 3.5l1.7 4.4 4.4 1.7-4.4 1.7L11 15.7 9.3 11.3 4.9 9.6l4.4-1.7z" /><path d="M17.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></symbol>
        <symbol id="ic-sofa" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 12V8.6A2.1 2.1 0 0 1 8.6 8h6.8a2.1 2.1 0 0 1 4.1.6V12" /><path d="M3.5 12.5a2 2 0 0 1 2 2V17h13v-2.5a2 2 0 0 1 4 0V19H1.5v-4.5a2 2 0 0 1 2-2z" transform="translate(1 0)" /></symbol>
        <symbol id="ic-car" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 16.5h16" /><path d="M5.5 16.5l1.7-5.3A2.2 2.2 0 0 1 9.3 9.6h5.4a2.2 2.2 0 0 1 2.1 1.6l1.7 5.3" /><path d="M4 16.5V20h2.6v-3.5M17.4 16.5V20H20v-3.5" /></symbol>
        <symbol id="ic-printer" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4.5h10v4.5H7z" /><path d="M5 9h14a2 2 0 0 1 2 2v4.5h-4V19H7v-3.5H3V11a2 2 0 0 1 2-2z" /><path d="M7 15.5h10" /></symbol>
        <symbol id="ic-shield" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.2l7 2.9v6c0 4.2-3 7.4-7 8.9-4-1.5-7-4.7-7-8.9v-6z" /><path d="M9 12.2l2.2 2.2 4-4.4" /></symbol>
        <symbol id="ic-users" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.2" /><path d="M3.2 19.5a5.8 5.8 0 0 1 11.6 0" /><path d="M16.2 5.4a3.2 3.2 0 0 1 0 5.4" /><path d="M17.6 14.4A5.8 5.8 0 0 1 20.8 19.5" /></symbol>
        <symbol id="ic-zap" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13.2 2.5L4.5 13.8h6.6L10 21.5l8.9-11.6h-6.5z" /></symbol>
        <symbol id="ic-award" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="9" r="5" /><path d="M8.6 13.4L7 21l5-2.6L17 21l-1.6-7.6" /></symbol>
        <symbol id="ic-briefcase" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7.5" width="18" height="12.5" rx="2" /><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5" /><path d="M3 12.5h18" /></symbol>

        {/* social */}
        <symbol id="ic-fb" viewBox="0 0 24 24"><path d="M14 9h3V6h-3c-1.9 0-3.4 1.5-3.4 3.4V11H8.2v3h2.4v7h3.1v-7h2.6l.5-3h-3.1V9.4c0-.3.2-.4.4-.4z" fill="currentColor" /></symbol>
        <symbol id="ic-ig" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.9" r="1.1" fill="currentColor" stroke="none" /></symbol>
        <symbol id="ic-wa" viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.8-.79.97-.14.16-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.84-.2-.49-.4-.42-.56-.43h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.17 1.73 2.64 4.19 3.7.59.26 1.04.41 1.4.52.59.19 1.12.16 1.54.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.11-.23-.17-.48-.29z" fill="currentColor" /></symbol>
      </svg>
    </>
  );
}
