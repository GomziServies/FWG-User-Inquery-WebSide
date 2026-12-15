import React from 'react';

/**
 * Unbundled consent notice for the booking flow: booking submission only processes the appointment,
 * while CRM/site-activity tracking uses a separate optional, initially unticked checkbox.
 */
export default function SubmitNotice({ crmConsent = false, onCrmConsentChange, disabled = false }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <label className="booking-crm-consent">
        <input
          type="checkbox"
          checked={Boolean(crmConsent)}
          disabled={disabled}
          onChange={(event) => onCrmConsentChange && onCrmConsentChange(event.target.checked)}
        />
        <span>
          Optional: allow Fitness with Gomzi to save my site activity (pages viewed and referral source) in CRM for personalised follow-up. Your booking works normally without ticking this box.{' '}
          <a href="/privacy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>
        </span>
      </label>
    </div>
  );
}
