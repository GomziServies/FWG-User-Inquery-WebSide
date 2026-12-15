import React from 'react';
import { HEALTH_SCORE_PACKAGES } from '../data/constants';
import HeroHealthPreview from './HeroHealthPreview';
import './HealthLanding.css';

const BLOOD_CHECKS = ['Blood Sugar & HbA1c', 'Cholesterol', 'Thyroid', 'Liver & Kidney', 'Vitamin D & B12'];

export default function Hero() {
  const startingPrice = Math.min(...HEALTH_SCORE_PACKAGES.map((item) => item.amount));

  return (
    <div className="hero-stage">
      <section id="top" className="wrap hero health-landing-hero">
        <div className="health-hero-copy health-hero-heading">
          <span className="badge-live"><i />Gomzi · Blood Test &amp; Health Check</span>
          <h1>One Checkup. <span>A Clearer Picture of Your Health.</span></h1>
          <p className="health-hero-intro">Blood tests, body composition and fitness checks in one 45-minute branch visit. Understand your health with a personal report and expert guidance.</p>
        </div>
        <HeroHealthPreview />
        <div className="health-hero-copy health-hero-details">
          <div className="health-hero-price">
            <div><small>Starting from</small><strong>₹{startingPrice.toLocaleString('en-IN')}</strong></div>
            <span>For 1 person<br />Couple &amp; family options available</span>
          </div>
          <div className="health-hero-tests">
            <h2>Your blood test panel includes</h2>
            <ul>{BLOOD_CHECKS.map((check) => <li key={check}><span aria-hidden="true">✓</span>{check}</li>)}</ul>
            <a href="#included">See all tests and health checks <span aria-hidden="true">→</span></a>
          </div>
          <div className="health-hero-benefits">
            <span><i aria-hidden="true">✓</i>Full blood reports in 24–48 hours</span>
            <span><i aria-hidden="true">✓</i>One-to-one expert report review</span>
          </div>
          <div className="health-hero-actions">
            <a className="btn btn-primary btn-lg" href="#packages">View health packages <span aria-hidden="true">→</span></a>
            <a className="health-hero-book" href="#book">Book online</a>
          </div>
          <p className="health-hero-location"><span aria-hidden="true">⌖</span> Adajan · Katargam · Vesu, Surat</p>
        </div>
      </section>
    </div>
  );
}
