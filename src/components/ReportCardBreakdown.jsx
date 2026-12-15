import React from 'react';
import { SCORE_BREAKDOWN } from '../data/constants';
import { useReveal } from '../hooks/useReveal';

export default function ReportCardBreakdown() {
  const [ref, visible] = useReveal();

  return (
    <section id="report" className="sec-light">
      <div
        ref={ref}
        className={`wrap reveal${visible ? ' is-in' : ''}`}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '44px',
          alignItems: 'flex-start'
        }}
      >
        <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="sec-head">
            <span className="eyebrow">YOUR HEALTH REPORT CARD</span>
            <h2>One number that tells you where you stand.</h2>
            <p>
              Every test adds up to your Health Score out of 100, with a colour-coded breakdown and your Health Age. Re-test after 90 days and watch your score climb.
            </p>
          </div>

          <article className="report-delivery-stage">
            <span className="report-delivery-time">During your visit</span>
            <h3>Your Fitness Card</h3>
            <p>
              Body scan, strength, stamina, posture, balance and vitals. Get your fitness score out of 50 before you leave.
            </p>
          </article>

          <article className="report-delivery-stage">
            <span className="report-delivery-time">Within 24–48 hours</span>
            <h3>Your Full Health Report</h3>
            <p>
              Your blood-test results are added for your final Health Score out of 100, explained in a free counselling session.
            </p>
          </article>
        </div>

        <div className="breakdown-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '20px', color: 'var(--ink)' }}>How your 100 points are built</h3>
            <span className="mini-tag" style={{ background: '#FFFFFF' }}>
              100 pts
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {SCORE_BREAKDOWN.map((item, idx) => {
              const pct = Math.round((item.points / 35) * 100);
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }} key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text2)' }}>{item.name}</span>
                    <b className="disp" style={{ fontSize: '14px', color: 'var(--deep)' }}>{item.points} pts</b>
                  </div>
                  <div className="bar-light">
                    <i
                      style={{
                        width: visible ? `${pct}%` : '0%',
                        transition: `width 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 70}ms`
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '6px' }}>
            <span className="legend-pill">
              <i style={{ background: '#16A34A' }} />
              Good
            </span>
            <span className="legend-pill">
              <i style={{ background: '#D97706' }} />
              Needs attention
            </span>
            <span className="legend-pill">
              <i style={{ background: '#DC2626' }} />
              Action needed
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
