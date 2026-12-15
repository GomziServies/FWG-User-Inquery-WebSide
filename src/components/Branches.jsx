import React, { useState } from 'react';
import { BRANCHES, getGoogleMapsUrl } from '../data/constants';
import { useReveal } from '../hooks/useReveal';

export default function Branches({ selectedKey: controlledKey, onSelectKey }) {
  const [ref, visible] = useReveal();
  const allLocations = BRANCHES.map((b) => ({ ...b, tag: 'BRANCH' }));
  const [internalKey, setInternalKey] = useState(allLocations[0].key);
  const selectedKey = controlledKey || internalKey;
  const setSelectedKey = onSelectKey || setInternalKey;
  const activeLoc = allLocations.find((l) => l.key === selectedKey) || allLocations[0];

  return (
    <section id="branches" className="sec-soft">
      <div
        ref={ref}
        className={`wrap reveal${visible ? ' is-in' : ''}`}
        style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', flexWrap: 'wrap' }}>
          <div className="sec-head">
            <span className="eyebrow">OUR SURAT BRANCHES</span>
            <h2>Get checked at a branch near you.</h2>
          </div>
          <a className="btn btn-ghost" href="tel:+918866842520">
            Call +91 88668 42520
          </a>
        </div>

        <div className="branch-directory">
          <div className="branch-tabs" role="tablist" aria-label="Surat branches">
            {allLocations.map((loc) => (
              <button
                key={loc.key}
                type="button"
                role="tab"
                className="branch-tab-btn"
                aria-selected={loc.key === activeLoc.key}
                onClick={() => setSelectedKey(loc.key)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="ico" style={{ width: '40px', height: '40px', borderRadius: '11px' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '.09em', color: 'var(--deep)' }}>
                      {loc.tag}
                    </span>
                    <span className="disp" style={{ fontSize: '16.5px', fontWeight: 700, color: 'var(--ink)' }}>
                      {loc.name}
                    </span>
                  </div>
                </div>
                <span style={{ fontSize: '18px', color: 'var(--deep)', fontWeight: 700 }} aria-hidden="true">→</span>
              </button>
            ))}
          </div>

          <div className="branch-spotlight" role="tabpanel">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <span className="eyebrow">{activeLoc.tag}</span>
                <span className="mini-tag">Morning fasting slots · 6:30 AM – 7:30 AM</span>
              </div>

              <h3 className="disp" style={{ margin: 0, fontSize: '28px', color: 'var(--ink)' }}>
                {activeLoc.name}
              </h3>

              <p style={{ margin: 0, fontSize: '15.5px', lineHeight: 1.65, color: 'var(--muted)' }}>
                {activeLoc.addr}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', paddingTop: '16px', borderTop: '1px solid var(--line)' }}>
              <a
                href={getGoogleMapsUrl(activeLoc.addr)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Get directions ↗
              </a>
              <a href="#book" className="btn btn-ghost">
                Book at this centre
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
