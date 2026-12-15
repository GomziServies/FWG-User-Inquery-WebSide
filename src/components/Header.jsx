import React, { useEffect, useRef, useState } from 'react';

const NAV_ITEMS = [
  { href: '/#included', label: 'What’s included' },
  { href: '/#packages', label: 'Packages' },
  { href: '/#how', label: 'How it works' },
  { href: '/#branches', label: 'Branches' },
  { href: '/#faq', label: 'FAQ' }
];

export default function Header({ onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);

  const handleLinkClick = (event, target) => {
    setMenuOpen(false);
    if (onNavigate) {
      event.preventDefault();
      onNavigate(target);
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event) => {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 1061px)');
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    const closeOnHashChange = () => setMenuOpen(false);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    desktop.addEventListener('change', closeOnDesktop);
    window.addEventListener('hashchange', closeOnHashChange);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
      desktop.removeEventListener('change', closeOnDesktop);
      window.removeEventListener('hashchange', closeOnHashChange);
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} className="top">
      <div className="wrap nav">
        <a
          href="/#top"
          className="nav-brand"
          aria-label="Fitness with Gomzi home"
          onClick={(e) => handleLinkClick(e, '/#top')}
        >
          <img
            src="/logo.png"
            alt="Fitness with Gomzi"
          />
        </a>

        <nav className="nav-links hide-sm" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => handleLinkClick(e, item.href)}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="acts">
          <a
            className="btn btn-ghost hide-sm"
            href="tel:+918866842520"
            style={{ minHeight: '42px', padding: '0 16px' }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
            </svg>
            88668 42520
          </a>

          <a
            className="btn btn-primary nav-book-btn"
            href="/#book"
            onClick={(e) => handleLinkClick(e, '/#book')}
          >
            Book a check
          </a>

          <button
            type="button"
            className="nav-menu-btn"
            ref={menuButtonRef}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav id="mobile-navigation" className={`mobile-drawer${menuOpen ? ' is-open' : ''}`} aria-label="Mobile" hidden={!menuOpen}>
        <div className="mobile-drawer-heading">
          <span>Explore</span>
          <span className="mobile-drawer-badge">Health Score 100</span>
        </div>
        <div className="mobile-nav-items">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => handleLinkClick(e, item.href)}>
              <span>{item.label}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
            </a>
          ))}
        </div>
        <a className="mobile-nav-call" href="tel:+918866842520" onClick={() => setMenuOpen(false)}>
          <span className="mobile-nav-call-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
          </span>
          <span className="mobile-nav-call-copy"><span>Need help booking?</span><strong>+91 88668 42520</strong></span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg>
        </a>
      </nav>
    </header>
  );
}
