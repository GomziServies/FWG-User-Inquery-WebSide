import React from 'react';
import { FAQS } from '../data/constants';
import { useReveal } from '../hooks/useReveal';

export default function FAQ() {
  const [ref, visible] = useReveal();

  return (
    <section id="faq" className="sec-light">
      <div
        ref={ref}
        className={`wrap reveal${visible ? ' is-in' : ''}`}
        style={{
          maxWidth: '840px',
          display: 'flex',
          flexDirection: 'column',
          gap: '26px'
        }}
      >
        <div className="sec-head" style={{ textAlign: 'center', alignItems: 'center', maxWidth: 'none' }}>
          <span className="eyebrow">QUESTIONS</span>
          <h2>Frequently asked</h2>
        </div>

        <div className="faq-hairline-list">
          {FAQS.map((item, idx) => (
            <details className="faq-hairline" key={idx}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
