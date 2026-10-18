import React from 'react';

export default function Hero() {
  return (
    <section id="top" className="wrap hero">
      <div className="hero-l">
        <span className="badge">
          <i />
          Check Karo India · Free Health Check Drive
        </span>

        <h1>
          Know your <span>Health Score</span> in just 45 minutes.
        </h1>

        <p className="lead">
          A complete, clinical-grade check of your body: blood test, body composition, strength, stamina and posture.
          You get your personal Health Report Card, explained by our experts. Completely free.
        </p>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <a className="btn btn-primary btn-lg" href="#book">
            Book my free slot{' '}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
          <a className="btn btn-ghost btn-lg" href="#included">
            See what’s checked
          </a>
        </div>

        <div className="ticks">
          <span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            100% free
          </span>
          <span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            45-minute visit
          </span>
          <span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            Report is yours to keep
          </span>
          <span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            No obligation to buy
          </span>
        </div>
      </div>

      <div className="hero-r">
        <div className="rc">
          <div className="rc-h">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '11px', letterSpacing: '.12em', color: 'var(--onDark2)' }}>
                HEALTH REPORT CARD
              </span>
              <span className="disp" style={{ fontSize: '17px', fontWeight: 600 }}>
                Sample client · Age 32
              </span>
            </div>
            <span
              style={{
                fontSize: '12px',
                padding: '6px 10px',
                borderRadius: '999px',
                background: 'var(--dark2)',
                color: 'var(--onDark)',
                fontWeight: 600
              }}
            >
              SAMPLE
            </span>
          </div>

          <div
            style={{
              padding: '24px',
              display: 'flex',
              gap: '24px',
              alignItems: 'center',
              borderBottom: '1px solid #E8EEEC'
            }}
          >
            <div style={{ position: 'relative', width: '132px', height: '132px', flex: 'none' }}>
              <svg
                width="132"
                height="132"
                viewBox="0 0 132 132"
                role="img"
                aria-label="Sample Health Score: 78 out of 100"
              >
                <circle cx="66" cy="66" r="54" fill="none" stroke="#E3ECE9" strokeWidth="12" />
                <circle
                  cx="66"
                  cy="66"
                  r="54"
                  fill="none"
                  stroke="var(--lime)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray="265 340"
                  transform="rotate(-90 66 66)"
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <span className="disp" style={{ fontSize: '36px', fontWeight: 700, lineHeight: 1 }}>
                  78
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>out of 100</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Health Age</span>
              <span className="disp" style={{ fontSize: '28px', fontWeight: 700, lineHeight: 1 }}>
                41 yrs
              </span>
              <span style={{ fontSize: '13px', color: '#9A3412', fontWeight: 600 }}>
                9 years older than actual age
              </span>
            </div>
          </div>

          <div style={{ padding: '8px 24px 20px' }}>
            <div className="rc-row">
              <span>Blood sugar (HbA1c)</span>
              <b>
                <i style={{ background: '#D97706' }} />
                5.9%
              </b>
            </div>
            <div className="rc-row">
              <span>Vitamin D</span>
              <b>
                <i style={{ background: '#991B1B' }} />
                14 ng/mL
              </b>
            </div>
            <div className="rc-row">
              <span>Body fat</span>
              <b>
                <i style={{ background: '#D97706' }} />
                27%
              </b>
            </div>
            <div className="rc-row">
              <span>Grip strength</span>
              <b>
                <i style={{ background: '#15803D' }} />
                Good
              </b>
            </div>
            <div className="rc-row">
              <span>VO2 max (est.)</span>
              <b>
                <i style={{ background: '#15803D' }} />
                38
              </b>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
