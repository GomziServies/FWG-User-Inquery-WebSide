import { useEffect, useRef, useState } from 'react';
import { CONFIG, HEALTH_SCORE_PACKAGES } from '../data/constants';
import './BookSlotPopup.css';

const SHOW_DELAY_MS = 2500;

export default function BookSlotPopup({
  onBook,
  paused = false,
  delayMs = SHOW_DELAY_MS,
}) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const dialogRef = useRef(null);
  const prevFocusRef = useRef(null);
  const isOpen = visible && !dismissed && !paused;

  useEffect(() => {
    if (dismissed || paused || visible) return;
    const timer = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [dismissed, paused, visible, delayMs]);

  useEffect(() => {
    if (!isOpen) return;
    prevFocusRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus({ preventScroll: true });
    }, 60);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDismissed(true);
        setVisible(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      prevFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  const handleClose = () => {
    setDismissed(true);
    setVisible(false);
  };

  const handleBook = () => {
    setDismissed(true);
    setVisible(false);
    // Wait a tick for body overflow unlock before smooth-scrolling to the form.
    window.requestAnimationFrame(() => {
      onBook?.();
    });
  };

  if (!isOpen) return null;

  const startingPrice = Math.min(...HEALTH_SCORE_PACKAGES.map((item) => item.amount));
  const slotTime = CONFIG.SLOT_TIMES?.[0] || '6:30 AM - 7:30 AM';

  return (
    <div
      className="bsp-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        className="bsp-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bsp-title"
        aria-describedby="bsp-desc"
        tabIndex={-1}
      >
        <button
          type="button"
          className="bsp-close"
          onClick={handleClose}
          aria-label="Close popup"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="bsp-media">
          <picture className="bsp-picture">
            <source media="(max-width: 620px)" srcSet="/images/doctor-consultation.webp" />
            <img
              className="bsp-photo"
              src="/images/visit-blood-sample.webp"
              alt="Doctor conducting a health checkup and consultation with a client"
              loading="eager"
              decoding="async"
            />
          </picture>
          <div className="bsp-media-scrim" aria-hidden="true" />
          <div className="bsp-brand">
            <img src="/logo.png" height="22" alt="Fitness with Gomzi" />
          </div>
          <div className="bsp-media-foot">
            <span className="bsp-format">45-minute branch visit</span>
            <span className="bsp-duration">Blood test &amp; full report</span>
          </div>
        </div>

        <div className="bsp-body">
          <p className="bsp-badge">
            <i aria-hidden="true" />
            Limited daily slots
          </p>

          <h2 id="bsp-title" className="bsp-title">Book Your Slot</h2>
          <p id="bsp-desc" className="bsp-subtitle">Blood Test &amp; Comprehensive Health Check</p>

          <ul className="bsp-meta">
            <li>
              <span className="bsp-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                  <path d="M3.5 10h17M8 3v4M16 3v4" />
                </svg>
              </span>
              <span>Morning slots · {slotTime}</span>
            </li>
            <li>
              <span className="bsp-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                  <circle cx="12" cy="9.5" r="2.5" />
                </svg>
              </span>
              <span>Adajan · Katargam · Vesu, Surat</span>
            </li>
            <li>
              <span className="bsp-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="8" r="3.5" />
                  <path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.7.8 2.8 2.5 3 5.2" />
                </svg>
              </span>
              <span>Only {CONFIG.SLOT_CAPACITY} slots per batch</span>
            </li>
          </ul>

          <div className="bsp-price-row">
            <div className="bsp-price">
              <b>₹{startingPrice.toLocaleString('en-IN')}</b>
              <small>starting for 1 person</small>
            </div>
            <span className="bsp-save">24–48 hr report</span>
          </div>

          <button
            type="button"
            className="bsp-cta"
            onClick={handleBook}
          >
            <span>Book Your Slot</span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>

          <button
            type="button"
            className="bsp-dismiss"
            onClick={handleClose}
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
