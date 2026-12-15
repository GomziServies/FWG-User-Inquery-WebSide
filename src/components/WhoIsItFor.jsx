import React from 'react';
import { TARGET_AUDIENCE } from '../data/constants';
import { useReveal } from '../hooks/useReveal';

export default function WhoIsItFor() {
  const [ref, visible] = useReveal();

  return (
    <section id="who" className="sec-soft">
      <div
        ref={ref}
        className={`wrap reveal${visible ? ' is-in' : ''}`}
        style={{ display: 'flex', flexDirection: 'column', gap: '34px' }}
      >
        <div className="sec-head">
          <span className="eyebrow">WHO IS IT FOR</span>
          <h2>If you’ve never had a complete check, this is for you.</h2>
        </div>

        <div className="index-spread">
          {TARGET_AUDIENCE.map((item, idx) => (
            <div className="index-item" key={idx}>
              <span className="index-num">0{idx + 1}</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <b className="disp" style={{ fontSize: '18px', color: 'var(--ink)' }}>{item.title}</b>
                <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.6, color: 'var(--muted)' }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
