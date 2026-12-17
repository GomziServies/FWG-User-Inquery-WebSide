import React from 'react';
import { EXTRA_FAMILY_PERSON_AMOUNT, HEALTH_SCORE_PACKAGES } from '../data/constants';

const FEATURES = ['Blood test panel', 'Body composition & fitness checks', 'Personal Health Report Card', 'Expert report review'];

export default function HealthPackages({ onSelect }) {
  const singlePrice = HEALTH_SCORE_PACKAGES.find((item) => item.people === 1).amount;

  return (
    <section id="packages" className="health-packages">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">HEALTH CHECK PACKAGES</span>
          <h2>A complete check for you and your family.</h2>
          <p>Choose how many people you’re booking for. Every package includes blood tests and our on-site health checks.</p>
        </div>
        <div className="health-package-grid">
          {HEALTH_SCORE_PACKAGES.map((item, idx) => {
            const savings = singlePrice * item.people - item.amount;
            return (
              <a className={`health-package-card${item.popular ? ' is-popular' : ''}`} key={item.people} href="#book" onClick={() => onSelect(item.people)} aria-label={`Select ${item.label} Health Check for ${item.people} ${item.people === 1 ? 'person' : 'people'}`}>
                {item.popular && <span className="health-package-popular">MOST POPULAR</span>}
                <div className="health-package-top">
                  <span className="health-package-people" aria-hidden="true">{String(idx + 1).padStart(2, '0')}</span>
                  <div><h3>{item.label} Health Check</h3><p>For {item.people} {item.people === 1 ? 'person' : 'people'}</p></div>
                </div>
                <div className="health-package-price"><strong>₹{item.amount.toLocaleString('en-IN')}</strong><span>total package price</span></div>
                <p className="health-package-saving">
                  {item.people === 4
                    ? `Save ₹${savings.toLocaleString('en-IN')} compared with individual bookings · +₹${EXTRA_FAMILY_PERSON_AMOUNT} per extra person`
                    : savings > 0
                      ? `Save ₹${savings.toLocaleString('en-IN')} compared with individual bookings`
                      : 'Your complete health check in one visit'}
                </p>
                <ul>{FEATURES.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul>
                <span className={`btn ${item.popular ? 'btn-primary' : 'btn-ghost'}`}>
                  Book for {item.people} {item.people === 1 ? 'person' : 'people'} <span aria-hidden="true">→</span>
                </span>
              </a>
            );
          })}
        </div>
        <p className="health-package-note">All prices are for branch visits in Surat. Payment confirms your appointment. Need help first? <a href="tel:+918866842520">Call our team.</a></p>
      </div>
    </section>
  );
}
