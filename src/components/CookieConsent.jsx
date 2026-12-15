import React, { useState, useEffect } from 'react';

const CHOICE_KEY = 'fg_cookie_choice';
const POLICY_URL = 'https://fggroup.in/cookie-policy';

/**
 * Cookie banner for the FWG Health Score page. "Accept All" is the consent for the visitor tracker
 * (fg-api /public/v1/visitor/tracker.js): from then on this browser gets a persistent visitor id and
 * the visit summary (pages, device, browser storage) is saved in the CRM as a "Website Visitor" lead —
 * no personal details until the booking form is sent. "Reject All" wipes the visitor id and stops the
 * tracker. The policy lives on the FG Group site because it covers all group landing pages.
 */
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const choice = localStorage.getItem(CHOICE_KEY);
      if (!choice) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  function accept() {
    try { localStorage.setItem(CHOICE_KEY, 'accepted'); } catch {}
    if (window.fgTracker && window.fgTracker.acceptCookies) window.fgTracker.acceptCookies();
    setVisible(false);
  }

  function reject() {
    try { localStorage.setItem(CHOICE_KEY, 'rejected'); } catch {}
    if (window.fgTracker && window.fgTracker.rejectCookies) window.fgTracker.rejectCookies();
    setVisible(false);
  }

  return (
    <div style={{
      position: 'fixed', bottom: '16px', left: '16px', right: '16px', zIndex: 2147483000,
      maxWidth: '1080px', margin: '0 auto',
      background: 'rgba(255, 255, 255, 0.97)', backdropFilter: 'blur(14px)',
      border: '1.5px solid rgba(153, 194, 41, 0.6)',
      borderRadius: '18px',
      boxShadow: '0 20px 50px -12px rgba(11, 18, 16, 0.18)',
      padding: '0 20px',
      animation: 'fgCookieSlideUp 0.4s ease-out',
    }}>
      <style>{`
        @keyframes fgCookieSlideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
      <div style={{
        display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '16px',
        padding: '16px 0',
      }}>
        <div style={{ flex: '1 1 400px', minWidth: 0 }}>
          <p style={{
            margin: 0, color: 'var(--text2, #2B3732)', fontSize: '13.5px', lineHeight: 1.6,
          }}>
            <span style={{ fontSize: '18px', marginRight: '8px', verticalAlign: 'middle' }}>&#x1F36A;</span>
            We use cookies and browser storage to improve your experience and analyse site traffic.
            Accepting lets our team's CRM save your visit summary (pages viewed, interests, device and
            browser storage) — no personal details are added unless you send the booking form.{' '}
            <a
              href={POLICY_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--deep, #4E680A)', textDecoration: 'underline', fontWeight: 700 }}
            >
              Read our Cookie &amp; Data Policy
            </a>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={reject}
            style={{
              padding: '10px 22px', borderRadius: '999px', border: '1.5px solid var(--line2, #CAD5C7)',
              background: '#FFFFFF', color: 'var(--ink, #0B1210)', fontSize: '13.5px', fontWeight: 700,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.target.style.background = '#F6F8F4'; }}
            onMouseLeave={(e) => { e.target.style.background = '#FFFFFF'; }}
          >
            Reject All
          </button>
          <button
            type="button"
            onClick={accept}
            style={{
              padding: '10px 22px', borderRadius: '999px', border: 'none',
              background: '#99C229', color: '#121C18', fontSize: '13.5px', fontWeight: 700,
              cursor: 'pointer', transition: 'all 0.2s',
              boxShadow: '0 4px 12px rgba(153, 194, 41, 0.35)',
            }}
            onMouseEnter={(e) => { e.target.style.opacity = '0.9'; }}
            onMouseLeave={(e) => { e.target.style.opacity = '1'; }}
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
