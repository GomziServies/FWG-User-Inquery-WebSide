import React from 'react';
import './BookingParticipants.css';

export default function BookingParticipants({ participants, onChange, onRemovePerson, disabled = false, fieldErrors = [] }) {
  const primary = participants[0];
  return (
    <div className="booking-people" aria-label={`Details for ${participants.length} ${participants.length === 1 ? 'person' : 'people'}`}>
      {participants.map((participant, index) => {
        const shared = index > 0 && participant.usePrimaryContact;
        const contact = shared ? primary : participant;
        const id = `booking-person-${index + 1}`;
        const err = fieldErrors[index] || {};
        return (
          <fieldset className="booking-person" key={index} disabled={disabled}>
            <legend>
              Person {index + 1}
              {index === 0 && <span>Main contact</span>}
              {index >= 4 && <span>Extra +₹449</span>}
              {index >= 4 && onRemovePerson && (
                <button
                  type="button"
                  className="booking-person-remove"
                  disabled={disabled}
                  onClick={() => onRemovePerson(index)}
                  aria-label={`Remove Person ${index + 1}`}
                >
                  Remove
                </button>
              )}
            </legend>
            {index === 0 ? (
              <p className="booking-person-note">Booking and payment confirmations will be sent to this person.</p>
            ) : (
              <label className="booking-person-shared"><input type="checkbox" checked={shared} onChange={(event) => onChange(index, 'usePrimaryContact', event.target.checked)} />Use Person 1’s mobile number and email</label>
            )}
            <div className="fgrid">
              <label className="field" htmlFor={`${id}-name`}>Full name *
                <input
                  id={`${id}-name`}
                  type="text"
                  autoComplete={`section-person-${index + 1} name`}
                  required
                  minLength={2}
                  maxLength={100}
                  aria-invalid={Boolean(err.name) || undefined}
                  placeholder={`Person ${index + 1}’s full name`}
                  value={participant.name}
                  onChange={(event) => onChange(index, 'name', event.target.value)}
                />
                {err.name && <span className="field-error-msg">{err.name}</span>}
              </label>
              <label className="field" htmlFor={`${id}-phone`}>Mobile number *
                <input
                  id={`${id}-phone`}
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete={`section-person-${index + 1} tel-national`}
                  required={!shared}
                  aria-invalid={Boolean(err.phone) || undefined}
                  placeholder="10-digit mobile number"
                  value={contact.phone}
                  disabled={shared}
                  onChange={(event) => onChange(index, 'phone', event.target.value)}
                />
                {err.phone && <span className="field-error-msg">{err.phone}</span>}
              </label>
              <label className="field" htmlFor={`${id}-email`}>Email *
                <input
                  id={`${id}-email`}
                  type="email"
                  autoComplete={`section-person-${index + 1} email`}
                  required={!shared}
                  maxLength={254}
                  aria-invalid={Boolean(err.email) || undefined}
                  placeholder="you@example.com"
                  value={contact.email}
                  disabled={shared}
                  onChange={(event) => onChange(index, 'email', event.target.value)}
                />
                {err.email && <span className="field-error-msg">{err.email}</span>}
              </label>
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

export function BookingParticipantSummary({ participants }) {
  return (
    <section className="booking-confirmed-people" aria-label="People included in your booking">
      <h3>People included ({participants.length})</h3>
      <div className="booking-confirmed-people-grid">
        {participants.map((participant) => (
          <div className="booking-confirmed-person" key={participant.person}>
            <span>Person {participant.person}{participant.person === 1 ? ' · Main contact' : ''}</span>
            <b>{participant.name}</b>
            <span>{participant.phone}</span>
            <span>{participant.email}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
