import React from 'react';
import './HeroHealthPreview.css';

export default function HeroHealthPreview() {
  return (
    <figure className="hero-visual health-hero-preview">
      <div className="hero-photo-frame health-preview-photo">
        <img
          src="/images/comprehensive-health-assessment.webp"
          alt="Health check categories wheel: blood test, body composition, vitals, stamina and VO2 max, posture and mobility, lung function, and expert counselling"
          width="1024"
          height="1024"
          fetchPriority="high"
        />
      </div>
    </figure>
  );
}
