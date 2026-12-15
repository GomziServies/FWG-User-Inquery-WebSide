import React, { useState } from 'react';
import { BRANCHES } from '../data/constants';

export default function Footer({ onSelectBranch, onNavigate }) {
  const [trackingStopped, setTrackingStopped] = useState(false);

  const handleBranchClick = (event, key) => {
    if (onSelectBranch) {
      event.preventDefault();
      onSelectBranch(key);
    }
  };

  const handleLinkClick = (event, target) => {
    if (onNavigate) {
      event.preventDefault();
      onNavigate(target);
    }
  };

  return (
    <footer>
      <div className="wrap foot">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '440px' }}>
          <a
            href="/#top"
            onClick={(e) => handleLinkClick(e, '/#top')}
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
              style={{ height: '44px', width: 'auto', display: 'block', objectFit: 'contain', flexShrink: 0 }}
            />
            <span className="disp" style={{ fontSize: '19px', fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
              Fitness with Gomzi
            </span>
          </a>
          <span style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--muted)' }}>
            Personal training, clinical nutrition and health coaching. Part of FG Group.
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', maxWidth: '320px' }}>
          <b style={{ color: 'var(--ink)' }}>Head Office</b>
          <span style={{ lineHeight: 1.6, color: 'var(--muted)' }}>
            2, GOMZI Abhushan Bungalows, Char Rasta, near Alkapuri, Shraddha Society, Katargam, Surat, Gujarat 395008
          </span>
          <a href="tel:+918866842520">
            +91 88668 42520
          </a>
          <a href="https://wa.me/918866842520" target="_blank" rel="noopener noreferrer">
            Chat on WhatsApp
          </a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
          <b style={{ color: 'var(--ink)' }}>Branches</b>
          {BRANCHES.map((branchItem) => (
            <a
              key={branchItem.key}
              href="/#branches"
              onClick={(e) => handleBranchClick(e, branchItem.key)}
              style={{ color: 'var(--text2)' }}
            >
              {branchItem.key}
            </a>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
          <b style={{ color: 'var(--ink)' }}>Policies &amp; Support</b>
          <a href="/privacy" onClick={(e) => handleLinkClick(e, '/privacy')}>
            Privacy Policy
          </a>
          <a href="/#faq" onClick={(e) => handleLinkClick(e, '/#faq')} style={{ color: 'var(--text2)' }}>
            FAQs
          </a>
          <a
            href="https://fggroup.in/cookie-policy"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--text2)' }}
          >
            Cookie &amp; Data Policy
          </a>
          <button
            type="button"
            onClick={() => {
              // Withdraws the agreement given by the cookie banner or the optional booking consent:
              // stops sharing details and visit activity with the CRM from this browser.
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
            style={{ background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'var(--muted)' }}
          >
            {trackingStopped ? 'Tracking stopped on this device' : 'Stop tracking on this device'}
          </button>
        </div>
      </div>

      <div style={{ borderTop: '1px solid var(--line)' }}>
        <div className="wrap" style={{ paddingTop: '18px', paddingBottom: '18px', fontSize: '12px', color: 'var(--muted)' }}>
          This is a health and fitness screening, not a medical diagnosis. © {new Date().getFullYear()} FG Group
        </div>
      </div>
    </footer>
  );
}
