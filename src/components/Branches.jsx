import React from 'react';
import { BRANCHES, HEAD_OFFICE, getGoogleMapsUrl } from '../data/constants';

export default function Branches() {
  const allLocations = [
    ...BRANCHES.map((b) => ({ ...b, tag: 'BRANCH', isHeadOffice: false })),
    { ...HEAD_OFFICE, tag: 'HEAD OFFICE', key: 'HeadOffice', isHeadOffice: true }
  ];

  return (
    <section id="branches" className="white-band">
      <div
        className="wrap"
        style={{
          paddingTop: '96px',
          paddingBottom: '96px',
          display: 'flex',
          flexDirection: 'column',
          gap: '40px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '24px', flexWrap: 'wrap' }}>
          <div className="sec-head">
            <span className="eyebrow">OUR SURAT BRANCHES</span>
            <h2>Get checked at a branch near you.</h2>
          </div>
          <a className="btn btn-ghost" href="tel:+918866842520">
            Call +91 88668 42520
          </a>
        </div>

        <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
          {allLocations.map((loc) => (
            <div
              className="card"
              key={loc.key}
              style={{
                background: loc.isHeadOffice ? 'var(--ink)' : 'var(--bg)',
                borderColor: loc.isHeadOffice ? 'var(--ink)' : 'var(--line)',
                color: loc.isHeadOffice ? '#fff' : 'inherit',
                gap: '14px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: 'var(--lime)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 'none'
                  }}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#0B1210"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      letterSpacing: '.08em',
                      color: loc.isHeadOffice ? 'var(--lime)' : 'var(--deep)'
                    }}
                  >
                    {loc.tag}
                  </span>
                  <span className="disp" style={{ fontSize: '19px', fontWeight: 600 }}>
                    {loc.name}
                  </span>
                </div>
              </div>

              <span
                style={{
                  fontSize: '14px',
                  lineHeight: 1.6,
                  color: loc.isHeadOffice ? 'var(--onDark)' : 'var(--muted)',
                  flexGrow: 1
                }}
              >
                {loc.addr}
              </span>

              <a
                href={getGoogleMapsUrl(loc.addr)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: loc.isHeadOffice ? 'var(--lime)' : 'var(--deep)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                Get directions ↗
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
