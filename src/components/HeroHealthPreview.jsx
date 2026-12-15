import React from 'react';
import './HeroHealthPreview.css';

const SAMPLE_METRICS = [
  { name: 'HbA1c', value: '5.9%', color: '#D97706' },
  { name: 'Vitamin D', value: '14 ng/mL', color: '#DC2626' },
  { name: 'VO2 max', value: '38 · Good', color: '#16A34A' }
];

export default function HeroHealthPreview() {
  return (
    <figure className="hero-visual health-hero-preview">
      <div className="hero-photo-frame health-preview-photo">
        <img
          src="/images/comprehensive-health-assessment.webp"
          alt="Health check categories: blood test, body composition, vitals, strength test, posture and mobility, balance and lungs, and expert counselling"
          width="1050"
          height="1050"
          fetchPriority="high"
        />
      </div>

      <figcaption className="hero-float-hud health-preview-card">
        <div className="health-preview-header">
          <div className="health-preview-summary">
            <div className="health-preview-score">
              <svg width="76" height="76" viewBox="0 0 132 132" role="img" aria-label="Sample Health Score: 78 out of 100">
                <defs>
                  <linearGradient id="heroPreviewScoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4E680A" />
                    <stop offset="100%" stopColor="#99C229" />
                  </linearGradient>
                </defs>
                <circle cx="66" cy="66" r="54" fill="none" stroke="#E8EFE5" strokeWidth="14" />
                <circle className="score-arc-anim" cx="66" cy="66" r="54" fill="none" stroke="url(#heroPreviewScoreGradient)" strokeWidth="14" strokeLinecap="round" strokeDasharray="265 340" transform="rotate(-90 66 66)" />
              </svg>
              <span aria-hidden="true">78</span>
            </div>
            <div className="health-preview-age">
              <span>Sample Health Card</span>
              <strong>Health Age: 41 yrs</strong>
              <small>9 years older than actual age</small>
            </div>
          </div>
          <span className="health-preview-sample">SAMPLE REPORT</span>
        </div>

        <div className="hero-hud-metrics">
          {SAMPLE_METRICS.map((metric) => (
            <div className="hero-mini-stat" key={metric.name}>
              <small>{metric.name}</small>
              <b><i style={{ background: metric.color }} aria-hidden="true" />{metric.value}</b>
            </div>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
