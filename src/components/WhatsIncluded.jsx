import React from 'react';

export default function WhatsIncluded() {
  return (
    <section id="included" className="wrap block">
      <div className="sec-head">
        <span className="eyebrow">WHAT’S INCLUDED</span>
        <h2>A full-body check, not just a weighing scale.</h2>
        <p>
          Looking fit and being healthy are two different things. We measure what’s happening inside, so you know exactly where you stand.
        </p>
      </div>

      <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
        <div className="card">
          <div className="ico">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2.5s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
            </svg>
          </div>
          <h3>Blood test</h3>
          <p>Sugar, HbA1c, cholesterol, liver, kidney, thyroid, Vitamin D, B12 and more, by a certified partner lab.</p>
        </div>

        <div className="card">
          <div className="ico">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="5" r="2.5" />
              <path d="M12 8v6M8 22l4-8 4 8M6 11h12" />
            </svg>
          </div>
          <h3>Body composition scan</h3>
          <p>Body fat %, muscle mass, visceral fat, body water and metabolic rate (BMR).</p>
        </div>

        <div className="card">
          <div className="ico">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z" />
            </svg>
          </div>
          <h3>Vitals</h3>
          <p>Blood pressure, resting heart rate and blood oxygen (SpO2).</p>
        </div>

        <div className="card">
          <div className="ico">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" />
            </svg>
          </div>
          <h3>Strength test</h3>
          <p>Grip strength, push-ups, plank and leg strength, matched to your age.</p>
        </div>

        <div className="card">
          <div className="ico">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12h4l2-5 4 10 2-5h6" />
            </svg>
          </div>
          <h3>Stamina &amp; VO2 max</h3>
          <p>Step test with heart-rate recovery to estimate your cardio fitness.</p>
        </div>

        <div className="card">
          <div className="ico">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v18M8 7h8M7 12h10M9 17h6" />
            </svg>
          </div>
          <h3>Posture &amp; mobility</h3>
          <p>Posture analysis, flexibility and joint mobility to spot pain risks early.</p>
        </div>

        <div className="card">
          <div className="ico">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5B7A0E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 3c-3 3-3 7 0 10M16 3c3 3 3 7 0 10M12 13v8M9 21h6" />
            </svg>
          </div>
          <h3>Balance &amp; lungs</h3>
          <p>Single-leg balance and peak-flow lung capacity test.</p>
        </div>

        <div className="card" style={{ background: 'var(--ink)', borderColor: 'var(--ink)', color: '#fff' }}>
          <div className="ico" style={{ background: 'var(--dark2)' }}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#9BC028"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <h3 style={{ color: '#fff' }}>Expert counselling</h3>
          <p style={{ color: 'var(--onDark)' }}>
            A one-to-one session to explain your report, plus 3 action steps you can start the same day.
          </p>
        </div>
      </div>
    </section>
  );
}
