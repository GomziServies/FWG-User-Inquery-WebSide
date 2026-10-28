import React, { useState } from 'react';

export default function Footer() {
  const [trackingStopped, setTrackingStopped] = useState(false);
  return (
    <footer>
      <div className="wrap foot">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '440px' }}>
          <a
            href="#top"
            aria-label="Fitness with Gomzi home"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '14px',
              textDecoration: 'none'
            }}
          >
            <img
              src="/logo.png"
              alt="Fitness with Gomzi"
              style={{ height: '46px', width: 'auto', display: 'block', objectFit: 'contain', flexShrink: 0 }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span className="disp" style={{ fontSize: '19px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
                Fitness with Gomzi
              </span>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--lime)', letterSpacing: '.08em', textTransform: 'uppercase', lineHeight: 1 }}>
                Rapid Fitness Transformer
              </span>
            </div>
          </a>
          <span style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--onDark)' }}>
            Personal training, clinical nutrition and health coaching. Part of FG Group.
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', maxWidth: '320px' }}>
          <b style={{ color: '#fff' }}>Head Office</b>
          <span style={{ lineHeight: 1.6, color: 'var(--onDark2)' }}>
            2, GOMZI Abhushan Bungalows, Char Rasta, near Alkapuri, Shraddha Society, Katargam, Surat, Gujarat 395008
          </span>
          <a href="tel:+918866842520" style={{ fontWeight: 600 }}>
            +91 88668 42520
          </a>
          <a href="https://wa.me/918866842520" target="_blank" rel="noopener noreferrer">
            Chat on WhatsApp
          </a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
          <b style={{ color: '#fff' }}>Branches</b>
          <a href="#branches" style={{ color: 'var(--onDark)' }}>
            Adajan
          </a>
          <a href="#branches" style={{ color: 'var(--onDark)' }}>
            Katargam
          </a>
          <a href="#branches" style={{ color: 'var(--onDark)' }}>
            Vesu
          </a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
          <b style={{ color: '#fff' }}>Campaign</b>
          <span style={{ color: 'var(--onDark2)' }}>Health Score 100 · Check Karo India</span>
          <a href="#faq" style={{ color: 'var(--lime)' }}>
            Privacy &amp; FAQs
          </a>
          <a
            href="https://fggroup.in/cookie-policy"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--onDark)' }}
          >
            Cookie &amp; Data Policy
          </a>
          <button
            type="button"
            onClick={() => {
              // Withdraws the agreement given by the cookie banner or the booking form: the visitor
              // tracker stops sharing details and visit activity with the CRM from this browser.
              try {
                if (window.fgTracker && window.fgTracker.rejectCookies) window.fgTracker.rejectCookies();
                else {
                  if (window.fgTracker && window.fgTracker.setConsent) window.fgTracker.setConsent(false);
                  else localStorage.setItem('fg_lead_consent', '0');
                  localStorage.removeItem('fg_vid');
                }
              } catch {}
              setTrackingStopped(true);
            }}
            style={{ background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'var(--onDark2)' }}
          >
            {trackingStopped ? 'Tracking stopped on this device' : 'Stop tracking on this device'}
          </button>
        </div>
      </div>

      <div style={{ borderTop: '1px solid var(--dark2)' }}>
        <div className="wrap" style={{ paddingTop: '18px', paddingBottom: '18px', fontSize: '12px', color: 'var(--onDark2)' }}>
          This is a health and fitness screening, not a medical diagnosis. © {new Date().getFullYear()} FG Group
        </div>
      </div>
    </footer>
  );
}
