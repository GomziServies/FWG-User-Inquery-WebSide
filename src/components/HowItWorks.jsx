import React from 'react';
import { STATIONS } from '../data/constants';

export default function HowItWorks() {
  return (
    <section id="how" className="wrap block" style={{ paddingBottom: '72px' }}>
      <div className="sec-head">
        <span className="eyebrow">HOW IT WORKS</span>
        <h2>Three simple steps.</h2>
      </div>

      <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        <div className="card">
          <span className="disp" style={{ fontSize: '44px', fontWeight: 700, color: 'var(--deep)', lineHeight: 1 }}>
            01
          </span>
          <h3 style={{ fontSize: '20px' }}>Fill the form at home</h3>
          <p style={{ fontSize: '15px' }}>
            Share your basic details and health history online in about 3 minutes. It saves time at the centre.
          </p>
        </div>

        <div className="card">
          <span className="disp" style={{ fontSize: '44px', fontWeight: 700, color: 'var(--deep)', lineHeight: 1 }}>
            02
          </span>
          <h3 style={{ fontSize: '20px' }}>Pick your branch, day &amp; slot</h3>
          <p style={{ fontSize: '15px' }}>
            Choose a morning slot that suits you. You’ll get confirmation and preparation steps on WhatsApp.
          </p>
        </div>

        <div className="card">
          <span className="disp" style={{ fontSize: '44px', fontWeight: 700, color: 'var(--deep)', lineHeight: 1 }}>
            03
          </span>
          <h3 style={{ fontSize: '20px' }}>Visit for 45 minutes</h3>
          <p style={{ fontSize: '15px' }}>
            Go through each station with our team and leave with your Fitness Card. Your full report follows in 24–48 hours.
          </p>
        </div>
      </div>

      <div className="card" style={{ borderRadius: '24px', padding: '32px', gap: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ fontSize: '22px' }}>Your 45 minutes, station by station</h3>
          <span style={{ fontSize: '14px', color: 'var(--muted)' }}>Blood sample first, while you’re fasting</span>
        </div>

        <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
          {STATIONS.map((st, index) => (
            <div className="station" key={index}>
              <small>{st.time}</small>
              <b>{st.name}</b>
              <span>{st.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
