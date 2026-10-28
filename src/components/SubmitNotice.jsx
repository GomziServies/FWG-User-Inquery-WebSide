import React from 'react';

/**
 * Shown above the booking wizard's confirm button. Sending the form is the visitor's agreement: the
 * visitor tracker (fg-api /public/v1/visitor/tracker.js) starts sharing their details and visit activity
 * with the CRM only when the booking is submitted.
 */
export default function SubmitNotice() {
  return (
    <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.55, color: 'var(--muted)' }}>
      By sending this booking you agree that Fitness With Gomzi saves your details and your activity on
      this site (pages viewed, how you found us) so our team can follow up. You can stop this anytime with
      &ldquo;Stop tracking on this device&rdquo; in the footer.
    </p>
  );
}
