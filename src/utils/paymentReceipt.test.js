import test from 'node:test';
import assert from 'node:assert/strict';
import { createPaymentReceiptPDF } from './paymentReceipt.js';

for (const [people, amount, label] of [[1, 579, 'Single'], [2, 999, 'Couple'], [3, 1399, 'Trio'], [4, 1799, 'Family'], [5, 2248, 'Family'], [6, 2697, 'Family']]) {
  test(`${label} receipt contains the payment and every participant`, () => {
    const data = {
      bookingId: 'FG-HFC0001', name: 'Other Contact', phone: '9876543210', email: 'other@example.com',
      packageLabel: label, packagePeople: people, packageAmount: amount,
      branch: 'Adajan Branch', branchAddress: '228, Time Square, Surat', dateLabel: '13 Dec 2026', slot: '6:30 AM - 7:30 AM',
      payment: { razorpay_payment_id: 'pay_example', razorpay_order_id: 'order_example', amount, paidAt: '2026-12-08T08:00:00Z' },
      participants: Array.from({ length: people }, (_, i) => ({ name: `Example Member ${i + 1}`, phone: '9876543210', email: `member${i + 1}@example.com` })),
    };
    const doc = createPaymentReceiptPDF(data);
    const pdf = doc.output();
    assert.match(pdf, /RECEIPT/);
    assert.match(pdf, /Receipt No.: FG-HFC0001/);
    assert.match(pdf, /Bill To/);
    assert.match(pdf, /Payment History/);
    assert.match(pdf, /Due Amount/);
    assert.doesNotMatch(pdf, /Other Contact|other@example.com/);
    assert.match(pdf, /pay_example/);
    assert.match(pdf, new RegExp(`${label} Health Check`));
    for (const person of data.participants) assert.ok(pdf.includes(person.name));
    assert.equal(doc.getNumberOfPages(), 2);
    assert.match(pdf, /Fitness With Gomzi Gym Rules & Regulation/);
    assert.match(pdf, /Terms and Condition :-/);
    assert.match(pdf, /Fitness With Gomzi Gym Management/);
    assert.doesNotMatch(pdf, /Clinical Diagnostic Intake|Report Slip/);
  });
}
test('a payment receipt cannot be generated for an unpaid booking', () => {
  assert.throws(() => createPaymentReceiptPDF({ packageAmount: 579 }), /completed payment/);
  assert.throws(() => createPaymentReceiptPDF({ payment: { razorpay_payment_id: 'pay_example', amount: 0 } }), /completed payment/);
});
test('Person 1 is billed even when the participants are supplied out of order', () => {
  const doc = createPaymentReceiptPDF({ bookingId: 'HS-EXAMPLE', payment: { razorpay_payment_id: 'pay_example', amount: 999 }, participants: [
    { person: 2, name: 'Second Member', email: 'second@example.com' },
    { person: 1, name: 'Primary Member', email: 'primary@example.com', phone: '9876543210' },
  ] });
  const text = doc.output();
  assert.ok(text.indexOf('(Primary Member)') < text.indexOf('(Second Member)'));
  assert.match(text, /primary@example.com/);
  assert.doesNotMatch(text, /second@example.com/);
});
