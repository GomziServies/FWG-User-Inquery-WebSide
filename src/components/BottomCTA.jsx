import React from 'react';

export default function BottomCTA() {
  return (
    <section className="wrap" style={{ paddingBottom: '96px' }}>
      <div
        style={{
          background: 'var(--lime)',
          borderRadius: '28px',
          padding: '56px 40px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '24px',
          boxShadow: '0 20px 48px -12px rgba(155, 192, 40, 0.4)'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '620px' }}>
          <h2 style={{ margin: 0, fontSize: 'clamp(28px, 3.5vw, 38px)', lineHeight: 1.15, color: 'var(--ink)' }}>
            Bahar se fit dikhna kaafi nahi. Check karo.
          </h2>
          <span style={{ fontSize: '17px', lineHeight: 1.6, color: '#1F2A0A', fontWeight: 500 }}>
            Find out your Health Score this month, free.
          </span>
        </div>
        <a className="btn btn-dark btn-lg" href="#book">
          Book my free slot
        </a>
      </div>
    </section>
  );
}
