import React from 'react';

export default function StatsStrip() {
  return (
    <section className="strip">
      <div className="wrap">
        <div className="stats">
          <div>
            <span className="disp">10+</span>
            <small>health checks in one visit</small>
          </div>
          <div>
            <span className="disp">45 min</span>
            <small>from check-in to report</small>
          </div>
          <div>
            <span className="disp">₹0</span>
            <small>no hidden charges</small>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '15px', color: 'var(--tint)' }}>
            Only <strong style={{ color: '#fff' }}>50 free slots</strong> this month
          </span>
          <a className="btn btn-primary" href="#book">
            Reserve yours
          </a>
        </div>
      </div>
    </section>
  );
}
