import React from 'react';

export default function CookiePolicy() {
  return (
    <section id="cookie-policy" style={{ padding: '60px 0 40px', background: '#111' }}>
      <div className="wrap" style={{ maxWidth: '800px' }}>
        <h2 className="disp" style={{ fontSize: '24px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
          Cookie &amp; Data Collection Policy
        </h2>
        <p style={{ color: 'var(--onDark2)', fontSize: '13px', marginBottom: '28px' }}>
          Fitness with Gomzi &mdash; Health Score Landing Page &mdash; Last updated: October 2026
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontSize: '14px', lineHeight: 1.7, color: 'var(--onDark)' }}>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>What this page does</h3>
            <p>
              This landing page uses a lightweight visitor tracker to understand how visitors interact with
              the Health Score campaign and, when a visitor confirms a booking, to create a lead in our CRM
              system. The tracker is loaded from our API server and uses browser storage to maintain
              session state.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>Before you confirm a booking (anonymous)</h3>
            <p style={{ marginBottom: '10px' }}>
              While browsing this page without confirming a booking, the tracker records only anonymous,
              non-identifying activity:
            </p>
            <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Pages viewed and buttons clicked</li>
              <li>Referring website (e.g. Google, Facebook, Instagram)</li>
              <li>UTM campaign parameters from the URL</li>
              <li>Device type (mobile / desktop)</li>
              <li>Timestamp of the visit</li>
            </ul>
            <p style={{ marginTop: '10px', fontWeight: 600, color: 'var(--lime)' }}>
              No name, phone number, email address, IP address, or persistent identifier is collected
              or sent before you confirm a booking.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>After you confirm a booking (with agreement)</h3>
            <p style={{ marginBottom: '10px' }}>
              Confirming a free booking on the last step acts as your agreement. A notice is displayed
              on the confirmation step. After confirmation, the following data is collected and sent to
              our CRM:
            </p>
            <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Name, phone number, email address, city (as entered in the booking form)</li>
              <li>All page activity from this and future sessions (pages viewed, clicks)</li>
              <li>Interest score calculated from your visit activity</li>
            </ul>
            <p style={{ marginTop: '10px' }}>
              This site does <strong>not</strong> read any profile data from other websites or browser
              storage. Only the details you type in the booking form are used.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '10px' }}>Browser storage used</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.08)', textAlign: 'left' }}>
                    <th style={{ padding: '8px 10px', borderBottom: '2px solid var(--dark2)', fontWeight: 700, color: '#fff' }}>Storage key</th>
                    <th style={{ padding: '8px 10px', borderBottom: '2px solid var(--dark2)', fontWeight: 700, color: '#fff' }}>Type</th>
                    <th style={{ padding: '8px 10px', borderBottom: '2px solid var(--dark2)', fontWeight: 700, color: '#fff' }}>Created when</th>
                    <th style={{ padding: '8px 10px', borderBottom: '2px solid var(--dark2)', fontWeight: 700, color: '#fff' }}>Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}><code style={{ color: 'var(--lime)' }}>fg_sid</code></td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>sessionStorage</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>Page load</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>Random session ID to group page views in one visit</td>
                  </tr>
                  <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}><code style={{ color: 'var(--lime)' }}>fg_anon_events</code></td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>sessionStorage</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>Page load</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>Anonymous page views and clicks (no identity)</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}><code style={{ color: 'var(--lime)' }}>fg_events</code></td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>sessionStorage</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>After booking confirm</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>Page activity linked to your contact details</td>
                  </tr>
                  <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}><code style={{ color: 'var(--lime)' }}>fg_lead_consent</code></td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>localStorage</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>After booking confirm</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>Records that you agreed to share contact details</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}><code style={{ color: 'var(--lime)' }}>fg_vid</code></td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>localStorage</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>After booking confirm</td>
                    <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--dark2)' }}>Visitor identifier for recognizing return visits</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>Third-party services</h3>
            <p>
              This page does not set any third-party tracking cookies. Google Fonts are loaded for
              typography; Google may set cookies through their CDN.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>How to opt out</h3>
            <p>
              You can withdraw your agreement at any time using the <strong>"Stop tracking on this
              device"</strong> option on the booking confirmation step. This removes your visitor
              identifier and stops the tracker from sending any further contact details or visit
              activity from this browser. You can also clear your browser storage for this site.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>Data retention</h3>
            <p>
              Anonymous visit events are automatically deleted after 90 days. Identified visitor records
              and leads are retained in the CRM for business follow-up. sessionStorage data is cleared
              when you close the browser tab.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>Contact</h3>
            <p>
              For questions about data collection on this page, contact FG Group at{' '}
              <a href="https://fggroup.in/contact" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--lime)' }}>
                fggroup.in/contact
              </a>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
