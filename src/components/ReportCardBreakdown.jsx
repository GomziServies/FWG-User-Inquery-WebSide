import React from 'react';
import { SCORE_BREAKDOWN } from '../data/constants';

export default function ReportCardBreakdown() {
  return (
    <section id="report" className="white-band">
      <div
        className="wrap"
        style={{
          paddingTop: '96px',
          paddingBottom: '96px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '56px',
          alignItems: 'flex-start'
        }}
      >
        <div style={{ flex: '1 1 440px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="sec-head">
            <span className="eyebrow">YOUR HEALTH REPORT CARD</span>
            <h2>One number that tells you where you stand.</h2>
            <p>
              Every test adds up to your Health Score out of 100, with a colour-coded breakdown and your Health Age. Re-test after 90 days and watch your score climb.
            </p>
          </div>

          <div className="part">
            <span className="k disp" style={{ background: 'var(--ink)', color: '#fff' }}>
              A
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <b>Fitness Card · on the spot</b>
              <span style={{ fontSize: '14px', lineHeight: 1.5, color: 'var(--muted)' }}>
                Body scan, strength, stamina, posture, balance and vitals. Score out of 50, handed to you before you leave.
              </span>
            </div>
          </div>

          <div className="part">
            <span className="k disp" style={{ background: 'var(--lime)', color: 'var(--ink)' }}>
              B
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <b>Full Health Report · in 24–48 hours</b>
              <span style={{ fontSize: '14px', lineHeight: 1.5, color: 'var(--muted)' }}>
                Blood results added for your final Health Score out of 100, explained in a free counselling session.
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            flex: '1 1 440px',
            minWidth: 0,
            background: 'var(--bg)',
            border: '1px solid var(--line)',
            borderRadius: '24px',
            padding: '32px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h3 style={{ margin: 0, fontSize: '20px' }}>How your 100 points are built</h3>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Points</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {SCORE_BREAKDOWN.map((item, idx) => (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }} key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ fontWeight: 500 }}>{item.name}</span>
                  <b>{item.points}</b>
                </div>
                <div className="bar">
                  <i style={{ width: `${Math.round((item.points / 35) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', paddingTop: '8px', fontSize: '13px', color: 'var(--text2)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#15803D' }} />
              Good
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#D97706' }} />
              Needs attention
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#991B1B' }} />
              Action needed
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
