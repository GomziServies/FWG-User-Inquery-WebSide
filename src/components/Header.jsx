import React from 'react';

export default function Header() {
  return (
    <header className="top">
      <div className="wrap nav">
        <a href="#top" aria-label="Fitness with Gomzi home" style={{ display: 'flex', alignItems: 'center' }}>
          <img
            src="/logo.png"
            alt="Gomzi – Rapid Fitness Transformer"
            style={{ height: '46px', width: 'auto', display: 'block', objectFit: 'contain' }}
          />
        </a>

        <nav className="hide-sm" aria-label="Main">
          <a href="#included">What’s included</a>
          <a href="#how">How it works</a>
          <a href="#report">Report card</a>
          <a href="#branches">Branches</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="acts">
          <a
            className="btn btn-ghost hide-sm"
            href="tel:+918866842520"
            style={{ minHeight: '44px', padding: '0 18px' }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
            </svg>
            88668 42520
          </a>
          <a
            className="btn btn-primary"
            href="#book"
            style={{ minHeight: '44px', padding: '0 20px' }}
          >
            Book free slot
          </a>
        </div>
      </div>
    </header>
  );
}
