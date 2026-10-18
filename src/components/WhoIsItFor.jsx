import React from 'react';
import { TARGET_AUDIENCE } from '../data/constants';

export default function WhoIsItFor() {
  return (
    <section className="wrap block">
      <div className="sec-head">
        <span className="eyebrow">WHO IS IT FOR</span>
        <h2>If you’ve never had a complete check, this is for you.</h2>
      </div>

      <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {TARGET_AUDIENCE.map((item, idx) => (
          <div className="card" style={{ padding: '24px', gap: '6px' }} key={idx}>
            <b style={{ fontSize: '17px' }}>{item.title}</b>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
