import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyParticipant, createParticipantDrafts, getBookingParticipants, getParticipantFieldErrors, validateBookingParticipants, formatParticipantSummary, hasPackageCapacity, isValidPackagePeople } from './bookingParticipants.js';

function filledDrafts() {
  return createParticipantDrafts().map((person, index) => ({ ...person, name: `Person Example ${index + 1}`, phone: `987654321${index}`, email: `person${index + 1}@example.com` }));
}

for (const people of [1, 2, 4]) {
  test(`${people}-person package validates and includes exactly ${people} participants`, () => {
    const drafts = filledDrafts();
    assert.equal(validateBookingParticipants(drafts, people), '');
    const participants = getBookingParticipants(drafts, people);
    assert.equal(participants.length, people);
    assert.deepEqual(participants.map((person) => person.person), Array.from({ length: people }, (_, index) => index + 1));
    assert.equal((formatParticipantSummary(participants).match(/Person \d:/g) || []).length, people);
  });
}

test('Couple and Family cannot proceed with missing additional people', () => {
  const drafts = filledDrafts();
  drafts[1].name = '';
  assert.match(validateBookingParticipants(drafts, 2), /Person 2.*full name/);
  drafts[1].name = 'Second Person';
  drafts[3].email = 'invalid';
  assert.match(validateBookingParticipants(drafts, 4), /Person 4.*email/);
});

test('shared contact details resolve from the current main contact without replacing names', () => {
  const drafts = filledDrafts();
  drafts[1] = { name: 'Second Person', phone: '', email: '', usePrimaryContact: true };
  assert.equal(validateBookingParticipants(drafts, 2), '');
  drafts[0].phone = '8765432109';
  drafts[0].email = 'updated@example.com';
  const people = getBookingParticipants(drafts, 2);
  assert.equal(people[1].name, 'Second Person');
  assert.equal(people[1].phone, '8765432109');
  assert.equal(people[1].email, 'updated@example.com');
});

test('switching to a smaller package excludes inactive people from validation and submission', () => {
  const drafts = filledDrafts();
  drafts[2].name = '';
  drafts[3].email = '';
  assert.equal(validateBookingParticipants(drafts, 2), '');
  assert.equal(getBookingParticipants(drafts, 2).length, 2);
  drafts[1].name = '';
  assert.equal(validateBookingParticipants(drafts, 1), '');
  assert.equal(getBookingParticipants(drafts, 1).length, 1);
});

test('individual contact details are validated and normalized for each person', () => {
  const drafts = filledDrafts();
  drafts[1].phone = '123';
  assert.match(validateBookingParticipants(drafts, 2), /Person 2.*mobile/);
  drafts[1].phone = '+91 9876543211';
  drafts[1].name = '  Second Person  ';
  drafts[1].email = '  second@example.com  ';
  assert.equal(validateBookingParticipants(drafts, 2), '');
  assert.deepEqual(getBookingParticipants(drafts, 2)[1], { person: 2, name: 'Second Person', phone: '9876543211', email: 'second@example.com', usePrimaryContact: false });
});

test('a package can only select slots with enough places for the entire group', () => {
  assert.equal(hasPackageCapacity(9, 10, 1), true);
  assert.equal(hasPackageCapacity(9, 10, 2), false);
  assert.equal(hasPackageCapacity(7, 10, 4), false);
  assert.equal(hasPackageCapacity(6, 10, 4), true);
  assert.equal(hasPackageCapacity(8, 10, 2), true);
  assert.equal(hasPackageCapacity(10, 10, 1), false);
});

test('getParticipantFieldErrors flags all empty or invalid fields across every participant at once', () => {
  const drafts = createParticipantDrafts();
  drafts[0] = { name: '', phone: '123', email: 'bad', usePrimaryContact: false };
  drafts[1] = { name: 'A', phone: '', email: 'ok@example.com', usePrimaryContact: false };
  const errors = getParticipantFieldErrors(drafts, 2);
  assert.equal(errors.length, 2);
  assert.ok(errors[0].name && errors[0].phone && errors[0].email);
  assert.ok(errors[1].name && errors[1].phone);
  assert.equal(errors[1].email, '');
});

test('Trio (3) and Family (4 to 10) packages validate cleanly while 0 or 11 people are rejected', () => {
  assert.equal(isValidPackagePeople(0), false);
  assert.equal(isValidPackagePeople(3), true);
  assert.equal(isValidPackagePeople(11), false);
  assert.equal(isValidPackagePeople(4), true);
  assert.equal(isValidPackagePeople(5), true);
  assert.equal(isValidPackagePeople(10), true);
  assert.match(validateBookingParticipants(createParticipantDrafts(), 0), /valid health check package/);
  assert.match(validateBookingParticipants(createParticipantDrafts(), 11), /valid health check package/);

  const drafts = Array.from({ length: 6 }, (_, index) => ({
    ...createEmptyParticipant(),
    name: `Family Member ${index + 1}`,
    phone: `987654321${index}`,
    email: `family${index + 1}@example.com`,
  }));
  assert.equal(validateBookingParticipants(drafts, 3), '');
  assert.equal(getBookingParticipants(drafts, 3).length, 3);
  assert.equal(validateBookingParticipants(drafts, 5), '');
  assert.equal(validateBookingParticipants(drafts, 6), '');
  assert.equal(getBookingParticipants(drafts, 6).length, 6);
  // Missing trailing drafts still validate safely as empty Person 5 fields
  assert.match(validateBookingParticipants(drafts.slice(0, 4), 5), /Person 5.*full name/);
});
