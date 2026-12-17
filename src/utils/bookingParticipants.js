export const MAX_BOOKING_PEOPLE = 10;

export function createEmptyParticipant() {
  return { name: '', phone: '', email: '', usePrimaryContact: false };
}

export function createParticipantDrafts(count = 4) {
  return Array.from({ length: Math.max(4, count) }, () => createEmptyParticipant());
}

export function isValidPackagePeople(people) {
  const count = Number(people);
  return count === 1 || count === 2 || (Number.isInteger(count) && count >= 4 && count <= MAX_BOOKING_PEOPLE);
}

export function getBookingParticipants(drafts, people) {
  const total = Number.isInteger(people) && people > 0 ? people : 0;
  const primary = drafts[0] || createEmptyParticipant();
  return Array.from({ length: total }, (_, index) => {
    const participant = drafts[index] || createEmptyParticipant();
    const shared = index > 0 && participant.usePrimaryContact;
    const contact = shared ? primary : participant;
    return {
      person: index + 1,
      name: String(participant.name || '').trim(),
      phone: String(contact.phone || '').replace(/\D/g, '').slice(-10),
      email: String(contact.email || '').trim(),
      usePrimaryContact: shared
    };
  });
}

export function getParticipantFieldErrors(drafts, people) {
  if (!isValidPackagePeople(people)) return [];
  const participants = getBookingParticipants(drafts, people);
  return participants.map((participant) => {
    const errors = { name: '', phone: '', email: '' };
    if (participant.name.length < 2) {
      errors.name = 'Please enter the full name.';
    }
    if (!/^[6-9]\d{9}$/.test(participant.phone)) {
      errors.phone = 'Please enter a valid 10-digit mobile number.';
    }
    if (!/^\S+@\S+\.\S+$/.test(participant.email)) {
      errors.email = 'Please enter a valid email address.';
    }
    return errors;
  });
}

export function validateBookingParticipants(drafts, people) {
  if (!isValidPackagePeople(people)) return 'Please select a valid health check package.';
  const participants = getBookingParticipants(drafts, people);
  if (participants.length !== people) return `Please enter details for all ${people} people.`;
  const fieldErrors = getParticipantFieldErrors(drafts, people);
  for (let i = 0; i < fieldErrors.length; i++) {
    const err = fieldErrors[i];
    const prefix = `Person ${i + 1}: `;
    if (err.name) return `${prefix}please enter the full name.`;
    if (err.phone) return `${prefix}please enter a valid 10-digit mobile number.`;
    if (err.email) return `${prefix}please enter a valid email address.`;
  }
  return '';
}

export function formatParticipantSummary(participants) {
  return participants.map((participant) => `Person ${participant.person}: ${participant.name}\nMobile: ${participant.phone}\nEmail: ${participant.email}`).join('\n\n');
}

export function hasPackageCapacity(booked, capacity, people) {
  return capacity - booked >= people;
}
