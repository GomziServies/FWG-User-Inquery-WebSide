export function createParticipantDrafts() {
  return Array.from({ length: 4 }, () => ({ name: '', phone: '', email: '', usePrimaryContact: false }));
}

export function getBookingParticipants(drafts, people) {
  const primary = drafts[0];
  return drafts.slice(0, people).map((participant, index) => {
    const contact = index > 0 && participant.usePrimaryContact ? primary : participant;
    return {
      person: index + 1,
      name: participant.name.trim(),
      phone: contact.phone.replace(/\D/g, '').slice(-10),
      email: contact.email.trim(),
      usePrimaryContact: index > 0 && participant.usePrimaryContact
    };
  });
}

export function getParticipantFieldErrors(drafts, people) {
  if (![1, 2, 4].includes(people)) return [];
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
  if (![1, 2, 4].includes(people)) return 'Please select a valid health check package.';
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
