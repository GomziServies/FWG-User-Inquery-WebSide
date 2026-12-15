import React from 'react';
import { HEALTH_SCORE_PACKAGES } from '../data/constants';
import './BottomCTA.css';

const startingPrice = Math.min(...HEALTH_SCORE_PACKAGES.map((item) => item.amount));

export default function BottomCTA() {
  return (
    <section id="health-booking-cta" className="sec-light booking-cta-section" aria-labelledby="booking-cta-title">
      <div className="wrap">
        <div className="booking-cta">
          <div className="booking-cta-copy">
            <span className="booking-cta-eyebrow">YOUR NEXT STEP</span>
            <h2 id="booking-cta-title">
              Book your blood test <span>&amp; health check.</span>
            </h2>
            <p>
              Understand your health with blood tests, fitness checks and a personal expert review.
            </p>
            <div className="booking-cta-price">
              <span>Packages from <strong>₹{startingPrice.toLocaleString('en-IN')}</strong> for 1 person</span>
              <span>45-minute visit</span>
            </div>
            <div className="booking-cta-actions">
              <a className="btn btn-primary booking-cta-book" href="#book">
                Enquire &amp; book <span aria-hidden="true">→</span>
              </a>
              <a className="booking-cta-call" href="tel:+918866842520">
                Call our team
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
