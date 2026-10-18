import React from 'react';
import { FAQS } from '../data/constants';

export default function FAQ() {
  return (
    <section
      id="faq"
      className="wrap"
      style={{
        maxWidth: '860px',
        paddingTop: '96px',
        paddingBottom: '96px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}
    >
      <div className="sec-head" style={{ textAlign: 'center', alignItems: 'center', maxWidth: 'none' }}>
        <span className="eyebrow">QUESTIONS</span>
        <h2>Frequently asked</h2>
      </div>

      <div>
        {FAQS.map((item, idx) => (
          <details key={idx}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
