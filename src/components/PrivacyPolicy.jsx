import React, { useState } from 'react';

export default function PrivacyPolicy({ onBackHome }) {
  const [trackingStopped, setTrackingStopped] = useState(false);

  const handleStopTracking = () => {
    try {
      if (window.fgTracker && window.fgTracker.rejectCookies) {
        window.fgTracker.rejectCookies();
      } else {
        if (window.fgTracker && window.fgTracker.setConsent) window.fgTracker.setConsent(false);
        else localStorage.setItem('fg_lead_consent', '0');
        localStorage.removeItem('fg_vid');
      }
      localStorage.setItem('fg_cookie_choice', 'rejected');
    } catch {}
    setTrackingStopped(true);
  };

  return (
    <section className="sec-light" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
      <div className="wrap" style={{ maxWidth: '860px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
        <div>
          <a
            href="/"
            className="btn btn-ghost"
            onClick={(event) => {
              if (onBackHome) {
                event.preventDefault();
                onBackHome();
              }
            }}
            style={{ minHeight: '38px', padding: '0 16px', fontSize: '13.5px', marginBottom: '20px' }}
          >
            ← Back to Health Checkup
          </a>

          <div className="sec-head" style={{ maxWidth: 'none' }}>
            <span className="eyebrow">PRIVACY POLICY</span>
            <h1 style={{ margin: 0, fontSize: 'clamp(28px, 4vw, 40px)', lineHeight: 1.12 }}>
              How Fitness with Gomzi handles your personal &amp; health data.
            </h1>
            <p style={{ margin: 0 }}>
              Last updated: December 2026 · Applies to our Health Checkup &amp; Blood Test booking service across Adajan, Katargam and Vesu, Surat.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <article className="ed-card">
            <h3>1. Information we collect</h3>
            <p>
              When you book an appointment or contact us, we collect your name, mobile number, email address, selected branch and time slot, participant details for group bookings, and payment confirmation reference from Razorpay (we do not store full card or UPI credentials). When your checkup is processed, your Fitness Card metrics and partner-lab blood test results are linked to your booking record. If you separately opt in via the cookie banner or the optional booking checkbox, our site tracker records pages viewed, referral source and device type.
            </p>
          </article>

          <article className="ed-card">
            <h3>2. Why we collect it</h3>
            <p>
              We use your booking details strictly to schedule and run your 45-minute branch visit, generate your payment receipt, coordinate fasting blood collection, deliver your Health Report Card, and conduct your 1-on-1 report review. Optional site-activity data is used only if you consent, to help our team understand how visitors use this page and respond to enquiries.
            </p>
          </article>

          <article className="ed-card">
            <h3>3. Who sees your data</h3>
            <p>
              Your booking and health report information is accessible only to authorised Fitness with Gomzi staff managing appointments and report counselling, our certified diagnostic partner lab for blood sample testing, and Razorpay for payment verification. We do not sell, rent or trade your contact or health details to third-party advertisers.
            </p>
          </article>

          <article className="ed-card">
            <h3>4. Data retention</h3>
            <p>
              Booking, health report and payment receipt records are retained only as long as needed to deliver your report card, support 90-day comparison re-tests, respond to follow-up queries and fulfil applicable accounting or legal requirements. Optional browser tracking identifiers can be cleared immediately from this device.
            </p>
          </article>

          <article className="ed-card">
            <h3>5. Your rights &amp; how to request deletion</h3>
            <p>
              You can ask to review, correct or delete your personal or health check records at any time, or withdraw optional tracking consent without affecting any existing appointment. Contact us at{' '}
              <a href="mailto:fitnesswithgomzi@gmail.com">fitnesswithgomzi@gmail.com</a> or call / WhatsApp{' '}
              <a href="tel:+918866842520">+91 88668 42520</a> (Head Office: 2, GOMZI Abhushan Bungalows, Katargam, Surat).
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', paddingTop: '6px' }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleStopTracking}
                style={{ minHeight: '40px', padding: '0 16px', fontSize: '13.5px' }}
              >
                {trackingStopped ? 'Tracking stopped on this device' : 'Stop tracking on this device'}
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
