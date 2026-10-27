import { CONFIG } from '../data/constants';

/**
 * Visitor tracking for the Health Score page: shows visitors on the CRM Omnichannel page
 * (marketing > omnichannel-leads, platform "Website Visitor", FWG panel) and turns a booking into one FWG lead with
 * the visitor's details and visit activity.
 *
 * The tracker itself lives in fg-api (src/public/visitor-tracker.js, site key "fwg-health-score"). Until the visitor
 * confirms a booking it only counts the visit anonymously (no name, phone, email, IP or persistent id).
 * Confirming the booking is the agreement: the last step shows a notice saying so (see BookingWizard).
 */

const SITE_KEY = 'fwg-health-score'; // fg-api src/config/website-sources.js

export function loadVisitorTracker() {
  if (typeof document === 'undefined' || window.__fgTrackerRequested) return;
  window.__fgTrackerRequested = true;

  const script = document.createElement('script');
  script.src = `${String(CONFIG.API_URL).replace(/\/+$/, '')}/public/v1/visitor/tracker.js`;
  script.async = true;
  script.setAttribute('data-site', SITE_KEY);
  script.setAttribute('data-profile-keys', ''); // this page saves no profile in the browser
  document.head.appendChild(script);
}

/**
 * Called when the visitor confirms the booking: hands the booking's contact details to the tracker (so the CRM lead
 * exists first) and returns the visitor id to tie the inquiry to the same lead. Never throws, never waits over 2.5s.
 */
export async function shareBookingWithTracker({ name, phone, email, city }, subject) {
  try {
    const tracker = window.fgTracker;
    if (!tracker || !tracker.consentOnSubmit) return null;
    await Promise.race([
      tracker.consentOnSubmit({ full_name: name, phone_number: phone, email, city }, subject),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);
    return tracker.visitorId || null;
  } catch {
    return null;
  }
}

/** "Stop tracking on this device": withdraws the agreement given with a booking. */
export function stopTracking() {
  try {
    if (window.fgTracker && window.fgTracker.setConsent) window.fgTracker.setConsent(false);
    else localStorage.setItem('fg_lead_consent', '0');
    localStorage.removeItem('fg_vid');
  } catch {
    // storage blocked: nothing was stored, nothing to withdraw
  }
}
