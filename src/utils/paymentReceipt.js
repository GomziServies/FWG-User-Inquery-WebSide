import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { GOMZI_LOGO_BASE64 } from './logoData.js';

// Keep the separately deployed API receipt renderer in sync with this layout.
export function createPaymentReceiptPDF(data = {}) {
  if (!data.payment?.razorpay_payment_id || !Number.isFinite(Number(data.payment.amount)) || Number(data.payment.amount) <= 0) {
    throw new Error('A completed payment is required to create a receipt.');
  }
  const doc = new jsPDF();
  const participants = data.participants?.length ? data.participants : [{ person: 1, name: data.name, phone: data.phone, email: data.email }];
  const primary = participants.find((person) => Number(person.person) === 1) || participants[0];
  const customer = { name: primary.name || data.name || '-', phone: primary.phone || data.phone || '-', email: primary.email || data.email || '-' };
  const amount = Number(data.payment.amount);
  const money = (value) => `INR ${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const paidAt = new Date(data.payment.paidAt || data.submittedAt);
  const paidDate = Number.isNaN(paidAt.getTime()) ? '-' : paidAt.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' });
  const pack = String(data.packageLabel || (participants.length >= 4 ? 'Family' : { 1: 'Single', 2: 'Couple', 3: 'Trio' }[participants.length]) || 'Health');
  const service = `${pack.replace(/ Health Check$/i, '')} Health Check`;
  const clean = (value) => String(value ?? '-').replace(/[\u2013\u2014]/g, '-');
  const green = [153, 194, 41];
  const border = [224, 231, 239];
  const left = 10;
  const width = 190;
  const right = 200;
  const font = (size = 10, bold = false, color = [15, 15, 15]) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };
  const box = (x, y, w, h, fill) => {
    doc.setDrawColor(...border);
    doc.setLineWidth(0.3);
    if (fill) doc.setFillColor(...fill);
    doc.rect(x, y, w, h, fill ? 'FD' : 'S');
  };
  const table = (y, head, body, columnStyles = {}, options = {}) => {
    autoTable(doc, {
      startY: y, head, body, theme: 'grid', margin: { left, right: 10, top: 15, bottom: 20 },
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 2.3, textColor: [15, 15, 15], lineColor: border, lineWidth: 0.25, overflow: 'linebreak', valign: 'middle' },
      headStyles: { fillColor: green, textColor: [0, 0, 0], fontStyle: 'bold', fontSize: 10 },
      columnStyles, rowPageBreak: 'avoid', ...options,
    });
    return doc.lastAutoTable.finalY;
  };
  const section = (label, y) => {
    if (y + 27 > 277) { doc.addPage(); y = 15; }
    box(left, y, width, 9, green);
    font(10, true);
    doc.text(label, left + 2.5, y + 6.2);
    return y + 9;
  };
  doc.setProperties({ title: `Payment receipt - ${data.bookingId}`, subject: 'Health check payment receipt', author: 'Fitness With Gomzi' });
  font(16, true);
  doc.text('RECEIPT', 105, 16, { align: 'center' });

  // Company details and logo, matching the supplied receipt reference.
  font(9);
  const addressLines = doc.splitTextToSize(`Address: ${clean(data.branchAddress || 'A-301, Ambrosia Business Hub, VIP Road, beside SMC Garden, Vesu, Surat, Gujarat 395007')}`, 122);
  const headerHeight = Math.max(53, 35 + addressLines.length * 4.8);
  const headerY = 23;
  box(left, headerY, width, headerHeight);
  font(15, true);
  doc.text('Fitness with Gomzi', 13.5, headerY + 12);
  font(9);
  doc.text(addressLines, 13.5, headerY + 21, { lineHeightFactor: 1.5 });
  let infoY = headerY + 23 + addressLines.length * 4.8;
  doc.text(`Branch Name: ${clean(data.branch || 'FWG')}`, 13.5, infoY);
  doc.text('Phone no.: 8866842520', 13.5, infoY + 5.2);
  doc.text('Email: fitnesswithgomzi@gmail.com', 13.5, infoY + 10.4);
  doc.addImage(GOMZI_LOGO_BASE64, 'PNG', 148, headerY + 16, 43, 23.4);

  const billY = headerY + headerHeight;
  const nameLines = (() => { font(11, true); return doc.splitTextToSize(clean(customer.name), 72); })();
  font(9);
  const emailLines = doc.splitTextToSize(clean(customer.email), 72);
  const receiptLines = doc.splitTextToSize(`Receipt No.: ${clean(data.bookingId)}`, 100);
  const billHeight = Math.max(41, 32 + nameLines.length * 5 + emailLines.length * 4.2, 24 + receiptLines.length * 5);
  box(left, billY, 80, billHeight);
  box(90, billY, 110, billHeight);
  box(left, billY, 80, 10.5, green);
  font(12, true);
  doc.text('Bill To', 12.5, billY + 7);
  font(11, true);
  doc.text(nameLines, 13, billY + 20, { lineHeightFactor: 1.3 });
  font(9, false, [100, 110, 125]);
  const emailY = billY + 23 + nameLines.length * 5;
  doc.text(emailLines, 13, emailY, { lineHeightFactor: 1.3 });
  font(8);
  doc.text('Person 1 - Primary contact', 13, billY + billHeight - 4);
  font(10, true);
  doc.text(receiptLines, 93, billY + 8, { lineHeightFactor: 1.4 });
  const receiptEnd = billY + 9 + receiptLines.length * 5;
  font(10);
  doc.text(`Date: ${paidDate}`, 93, receiptEnd + 2);
  doc.text(`Phone No.: ${clean(customer.phone)}`, 93, receiptEnd + 10);
  doc.text(`Package: ${participants.length} ${participants.length === 1 ? 'person' : 'people'}`, 93, receiptEnd + 18);

  let y = table(billY + billHeight, [['Services', 'Amount (INR)', 'Total Amount (INR)']], [[service, money(amount), money(amount)]], { 0: { cellWidth: 94 }, 1: { cellWidth: 44 }, 2: { cellWidth: 52 } });
  const description = [
    'Full Body Health & Fitness Checkup',
    `${clean(data.branch)} | ${clean(data.dateLabel || data.date)}`,
    `Time: ${clean(data.slot)}`,
  ].join('\n');
  y = table(y, [['Description', 'Amount']], [[
    description,
    { content: `Total Amount:  ${money(amount)}\nPaid Amount:   ${money(amount)}\nDue Amount:    ${money(0)}`, styles: { fontStyle: 'bold', textColor: [22, 115, 55], lineHeight: 1.4 } },
  ]], { 0: { cellWidth: 104 }, 1: { cellWidth: 86 } });

  y = section(`Members included (${participants.length})`, y);
  y = table(y, [['No.', 'Member Name']], participants.map((person, index) => [String(person.person || index + 1), clean(person.name)]), { 0: { cellWidth: 17, halign: 'center' }, 1: { cellWidth: 173 } }, { headStyles: { fillColor: [242, 247, 226], textColor: [0, 0, 0], fontSize: 9 }, styles: { font: 'helvetica', fontSize: 9, cellPadding: 2, lineColor: border, lineWidth: 0.25, textColor: [15, 15, 15] } });

  y = section('Payment History', y);
  y = table(y, [['No.', 'Payment Date', 'Amount (INR)', 'Payment Method', 'Reference No.', 'Remarks', 'Balance (INR)']], [[
    '1', paidDate, money(amount), 'Razorpay', clean(data.payment.razorpay_payment_id), 'Paid in full', money(0),
  ]], { 0: { cellWidth: 11, halign: 'center' }, 1: { cellWidth: 27 }, 2: { cellWidth: 29 }, 3: { cellWidth: 29 }, 4: { cellWidth: 40 }, 5: { cellWidth: 27 }, 6: { cellWidth: 27 } }, {
    headStyles: { fillColor: [242, 247, 226], textColor: [0, 0, 0], fontSize: 8 },
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 2, lineColor: border, lineWidth: 0.25, textColor: [15, 15, 15], overflow: 'linebreak' },
  });

  if (y + 27 > 277) { doc.addPage(); y = 15; }
  box(left, y, 104, 27);
  box(114, y, 86, 27);
  box(114, y, 86, 9, green);
  font(10, true);
  doc.text('Administrator:', 117, y + 6.2);
  font(8);
  doc.text('Fitness with Gomzi', 117, y + 16);
  doc.text('Computer-generated payment receipt', 117, y + 22);
  doc.text('Thank you for your payment.', 13, y + 10);
  doc.text('Keep this receipt for your records.', 13, y + 16);

  // Page 2: Receipt Terms & Conditions (Fitness With Gomzi Gym Rules & Regulation)
  doc.addPage();
  font(14, true);
  doc.text('Fitness With Gomzi Gym Rules & Regulation', 105, 18, { align: 'center' });
  box(left, 24, width, 9, green);
  font(11, true);
  doc.text('Terms and Condition :-', left + 2.5, 30);

  const termsTop = 33;
  let ty = termsTop + 6;
  font(8, false);
  const introLines = doc.splitTextToSize(
    'Welcome to Fitness With Gomzi Gym! To ensure a safe, clean, and enjoyable environment for all members, please review and abide by the following rules and regulations:',
    width - 6
  );
  doc.text(introLines, left + 3, ty, { lineHeightFactor: 1.35 });
  ty += introLines.length * 3.9 + 2.5;

  const termsSections = [
    ['1. Membership:', [
      '* All members must have a valid membership to access the gym facilities.',
      '* Memberships are non-transferable and non-refundable.',
      '* Members must check in at the front desk upon arrival using their membership card or app.',
    ]],
    ['2. General Behavior:', [
      '* Respect fellow gym members and staff. Harassment, intimidation, or disrespectful behavior will not be tolerated.',
      '* Keep the gym clean. Wipe down equipment after use with the provided disinfectant wipes.',
      '* Return all equipment, weights, and accessories to their designated places after use.',
    ]],
    ['3. Dress Code:', [
      '* Appropriate athletic attire, including shirts and athletic shoes, must be worn at all times.',
      '* No sandals, open-toed shoes, or jeans are permitted in the workout areas.',
    ]],
    ['4. Safety:', [
      '* Warm up before using heavy weights and use a spotter when necessary.',
      '* Do not drop weights or misuse equipment.',
      '* In case of injury or emergency, notify gym staff immediately.',
    ]],
    ['5. Personal Belongings:', [
      '* Use lockers for storing personal belongings. The gym is not responsible for lost or stolen items.',
      '* Locks left on lockers overnight may be removed by management.',
    ]],
    ['6. Facility Usage:', [
      '* Limit cardio equipment use to 30 minutes during peak hours.',
      '* Do not monopolize equipment. Allow other members to work in between sets.',
      '* Use of the sauna, steam room, or pool is subject to specific area guidelines.',
    ]],
    ['7. Age Restrictions:', [
      '* Members under the age of 16 must be accompanied by a parent or guardian.',
      '* Children under 12 are not permitted in workout areas.',
    ]],
    ['8. Cancellation and Suspension:', [
      '* Failure to comply with gym rules may result in the suspension or termination of membership.',
      '* Membership cancellations require a 30-day written notice.',
    ]],
    ['9. Changes to Rules:', [
      '* Management reserves the right to update or modify these rules at any time. Changes will be posted in the facility.',
    ]],
  ];

  termsSections.forEach(([heading, items]) => {
    font(8.5, true);
    doc.text(heading, left + 3, ty);
    ty += 4.4;
    font(7.8, false);
    items.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, width - 8);
      doc.text(wrapped, left + 3, ty, { lineHeightFactor: 1.3 });
      ty += wrapped.length * 3.7 + 0.6;
    });
    ty += 1.6;
  });

  ty += 1.5;
  font(8, false);
  doc.text('Thank you for helping us maintain a safe and motivating environment. Enjoy your workout!', left + 3, ty);
  ty += 5.5;
  font(8.5, true);
  doc.text('Fitness With Gomzi Gym Management', left + 3, ty);
  box(left, termsTop, width, ty + 5 - termsTop);

  for (let page = 1; page <= doc.getNumberOfPages(); page += 1) {
    doc.setPage(page);
    font(7, false, [100, 110, 125]);
    doc.text('Fitness with Gomzi | Payment receipt', left, 289);
    doc.text(`Page ${page} of ${doc.getNumberOfPages()}`, right, 289, { align: 'right' });
  }
  return doc;
}

export const getPaymentReceiptPDFBlob = (data) => createPaymentReceiptPDF(data).output('blob');
export function downloadPaymentReceiptPDF(data) {
  createPaymentReceiptPDF(data).save(`Gomzi_Payment_Receipt_${data.bookingId}.pdf`);
}
