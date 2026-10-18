import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { GOMZI_LOGO_BASE64 } from './logoData.js';

/**
 * Creates an executive, formal clinical table-styled Health Score 100 PDF voucher.
 * Matches the exact executive-table layout with black headers, thin borders,
 * top summary box, 4 structured tables, pre-test fasting notes, and official Gomzi logo.
 * 
 * @param {Object} data - Intake submission and appointment data
 * @returns {jsPDF} doc - Ready jsPDF instance
 */
export function createHealthScorePDF(data = {}) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const leftMargin = 12;
  const rightMargin = 12;
  const contentWidth = pageWidth - leftMargin - rightMargin; // 186mm

  // ----------------------------------------------------
  // 1. TOP HEADER & LOGO (Left side)
  // ----------------------------------------------------
  const topY = 8;
  const logoWidth = 26;
  const logoHeight = 14.2; // Exact aspect ratio 156/85 ~ 1.835

  try {
    if (GOMZI_LOGO_BASE64) {
      doc.addImage(GOMZI_LOGO_BASE64, 'PNG', leftMargin, topY, logoWidth, logoHeight);
    }
  } catch (err) {
    console.warn('Could not render Gomzi logo in PDF:', err);
  }

  // Header Title text next to logo
  const textStartX = leftMargin + logoWidth + 4; // ~40mm
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('FITNESS WITH GOMZI', textStartX, topY + 4.5);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(20, 20, 20);
  doc.text('CHECK KARO INDIA · HEALTH SCORE 100', textStartX, topY + 9);

  doc.setFontSize(6.8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text('Clinical Diagnostic Intake & Fasting Token | 45-Min Protocol', textStartX, topY + 13);

  // ----------------------------------------------------
  // 2. TOP RIGHT SUMMARY BOX (Matching reference format)
  // ----------------------------------------------------
  const boxX = 128;
  const boxY = topY;
  const boxWidth = pageWidth - rightMargin - boxX; // ~70mm
  const boxHeight = 19;
  const rowH = boxHeight / 4; // 4.75mm per row

  // Outer border
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.25);
  doc.rect(boxX, boxY, boxWidth, boxHeight);

  // 4 internal rows
  const summaryRows = [
    { label: 'Candidate ID', value: String(data.bookingId || 'HS-PENDING') },
    { label: 'Branch', value: String(data.branch || 'Surat Branch') },
    { label: 'Date', value: String(data.dateLabel || data.date || 'Scheduled') },
    { label: 'Slot', value: `${String(data.slot || 'Morning')} (Fasting)` }
  ];

  summaryRows.forEach((row, idx) => {
    const curRowY = boxY + (idx * rowH);
    if (idx > 0) {
      // Horizontal separator line
      doc.setLineWidth(0.15);
      doc.setDrawColor(0, 0, 0);
      doc.line(boxX, curRowY, boxX + boxWidth, curRowY);
    }
    // Label left
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(60, 60, 60);
    doc.text(row.label, boxX + 2, curRowY + 3.4);

    // Value right
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(0, 0, 0);
    doc.text(row.value, boxX + boxWidth - 2, curRowY + 3.4, { align: 'right' });
  });

  // Table styling presets matching the user's reference image
  const commonTableStyles = {
    theme: 'grid',
    margin: { left: leftMargin, right: rightMargin },
    styles: {
      font: 'helvetica',
      fontSize: 6.8,
      cellPadding: 1.1,
      lineColor: [0, 0, 0],
      lineWidth: 0.15,
      textColor: [0, 0, 0]
    },
    headStyles: {
      fillColor: [0, 0, 0],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.2,
      cellPadding: 1.2,
      lineColor: [0, 0, 0],
      lineWidth: 0.2
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255]
    }
  };

  // Helper to draw section title
  const drawSectionTitle = (title, yPos) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(0, 0, 0);
    doc.text(title, leftMargin, yPos);
  };

  let currentY = topY + boxHeight + 4; // ~31mm

  // ----------------------------------------------------
  // SECTION 1: CANDIDATE PROFILE & DEMOGRAPHICS
  // ----------------------------------------------------
  drawSectionTitle('1. CANDIDATE PROFILE & DEMOGRAPHICS', currentY);
  currentY += 1.8;

  const goalsText = Array.isArray(data.goals) && data.goals.length > 0 
    ? data.goals.join(', ') 
    : (data.goals || 'General Health & Fitness');

  autoTable(doc, {
    ...commonTableStyles,
    startY: currentY,
    head: [['Sr', 'Profile Item', 'Candidate Intake Value', 'Clinical Verification / Status']],
    body: [
      ['1', 'Full Name', data.name || '-', 'Primary Member Identity Confirmed'],
      ['2', 'Contact Phone', data.phone || '-', 'Verified Active WhatsApp Contact'],
      ['3', 'Email Address', data.email || '-', 'Digital Intake Report Recipient'],
      ['4', 'Age & Gender', `${data.age || '-'} Years | ${data.gender || '-'}`, 'Demographic Baseline Recorded'],
      ['5', 'City / Branch', `${data.city || '-'} | ${data.branch || '-'}`, 'Assigned Clinical Testing Center'],
      ['6', 'Primary Goal(s)', goalsText, 'Focused Consultation Target'],
      ['7', 'Medical Flag', data.safetyFlag || 'No Contraindications', data.safetyFlag && data.safetyFlag !== 'No' ? 'Supervised Protocol Required' : 'Cleared for 9-Station Protocol']
    ],
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 46 },
      2: { cellWidth: 72 },
      3: { cellWidth: 58 }
    }
  });

  currentY = doc.lastAutoTable.finalY + 3.2;

  // ----------------------------------------------------
  // SECTION 2: CLINICAL INTAKE & LIFESTYLE ASSESSMENT
  // ----------------------------------------------------
  drawSectionTitle('2. CLINICAL INTAKE & LIFESTYLE ASSESSMENT', currentY);
  currentY += 1.8;

  const condsText = Array.isArray(data.conditions) && data.conditions.length > 0 
    ? data.conditions.join(', ') 
    : (data.conditions || 'None Reported');

  autoTable(doc, {
    ...commonTableStyles,
    startY: currentY,
    head: [['Sr', 'Assessment Parameter', 'Candidate Response', 'Clinical Category / Benchmark']],
    body: [
      ['1', 'Physical Activity Level', data.activity || 'Moderate Active', 'Metabolic Baseline Expenditure'],
      ['2', 'Daily Sleep Duration', data.sleep || '7 - 8 Hours', 'Neurological & Tissue Recovery Index'],
      ['3', 'Dietary Preference', data.diet || 'Balanced', 'Nutritional Baseline Intake'],
      ['4', 'Perceived Stress Level', data.stress || 'Normal', 'Autonomic Tone & Cortisol Benchmark'],
      ['5', 'Tobacco / Alcohol Habit', data.smokingAlcohol || 'Never', 'Cardiovascular & Hepatic Risk Screen'],
      ['6', 'Pre-existing Conditions', condsText, 'Medical History Alert'],
      ['7', 'Prescription Medications', data.medicines || 'None Reported', 'Pharmacological Cross-Reference'],
      ['8', 'Musculoskeletal Limitations', data.injury || 'None Reported', 'Biomechanical Kinetic Restriction']
    ],
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 50 },
      2: { cellWidth: 68 },
      3: { cellWidth: 58 }
    }
  });

  currentY = doc.lastAutoTable.finalY + 3.2;

  // ----------------------------------------------------
  // SECTION 3: PAR-Q CARDIOVASCULAR & EXERCISE SAFETY CLEARANCE
  // ----------------------------------------------------
  drawSectionTitle('3. PAR-Q CARDIOVASCULAR & EXERCISE SAFETY CLEARANCE', currentY);
  currentY += 1.8;

  autoTable(doc, {
    ...commonTableStyles,
    startY: currentY,
    head: [['Sr', 'PAR-Q Medical Screen Item', 'Response', 'Clinical Safety Clearance Status']],
    body: [
      ['1', 'Chest discomfort or pain during physical exertion or at rest', data.parqChestPain || 'No', 'Cleared for Active Treadmill Stress Protocol'],
      ['2', 'Episodes of dizziness, loss of balance, or blackouts', data.parqDizzy || 'No', 'Cleared for Dynamic Balance & Agility Scan'],
      ['3', 'Doctor advised exercise only under medical supervision', data.parqDoctorAdvice || 'No', 'Approved for Full 9-Station Assessment'],
      ['4', 'History of anabolic or performance enhancement agent use', data.steroidUse || 'Never', 'Endocrine & Metabolic Baseline Verified']
    ],
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 92 },
      2: { cellWidth: 24, halign: 'center' },
      3: { cellWidth: 60 }
    }
  });

  currentY = doc.lastAutoTable.finalY + 3.2;

  // ----------------------------------------------------
  // SECTION 4: 45-MINUTE 9-STATION CLINICAL TIMELINE
  // ----------------------------------------------------
  drawSectionTitle('4. 45-MINUTE 9-STATION CLINICAL TIMELINE', currentY);
  currentY += 1.8;

  autoTable(doc, {
    ...commonTableStyles,
    startY: currentY,
    head: [['Station', 'Time Window', 'Station Name', 'Diagnostic Modality', 'Assessment Output']],
    body: [
      ['Station 01', '00:00 - 05:00 min', 'Rapid Vitals & BP Check', 'Resting HR, SpO2, Blood Pressure', 'Hemodynamic Baseline'],
      ['Station 02', '05:00 - 10:00 min', 'Full Body BIA Composition', '4-Frequency Segmental BIA', 'Visceral Fat & Muscle Mass'],
      ['Station 03', '10:00 - 15:00 min', 'Fasting Lipid & Gluco Check', 'Capillary Point-of-Care Blood', 'Fasting Sugar & Lipids'],
      ['Station 04', '15:00 - 20:00 min', 'Pulmonary Lung Spirometry', 'Digital Peak Flow (PEF) & FVC', 'Respiratory Capacity'],
      ['Station 05', '20:00 - 25:00 min', '3D Orthopedic Spine Posture', 'AI Biomechanical Vision Scan', 'Postural & Spinal Deviations'],
      ['Station 06', '25:00 - 30:00 min', 'VO2 Max Aerobic Capacity', 'Sub-Maximal Treadmill Protocol', 'Cardiorespiratory Score'],
      ['Station 07', '30:00 - 35:00 min', 'Neuromuscular & Power Test', 'Isometric Force Dynamometry', 'Peak Force & Symmetry'],
      ['Station 08', '35:00 - 40:00 min', 'Joint Mobility & Flexibility', 'Kinetic Digital Goniometry', 'Kinetic Range & Joint Map'],
      ['Station 09', '40:00 - 45:00 min', 'Executive Physician Review', 'Doctor Consultation & Script', 'Health Score 100™ Dossier']
    ],
    columnStyles: {
      0: { cellWidth: 18, halign: 'center' },
      1: { cellWidth: 26, halign: 'center' },
      2: { cellWidth: 46 },
      3: { cellWidth: 48 },
      4: { cellWidth: 48 }
    }
  });

  currentY = doc.lastAutoTable.finalY + 3.2;

  // ----------------------------------------------------
  // SECTION 5: NOTES AND PRE-TEST ASSUMPTIONS / FASTING RULES
  // ----------------------------------------------------
  drawSectionTitle('5. NOTES AND PRE-TEST ASSUMPTIONS / FASTING RULES', currentY);
  currentY += 1.8;

  const notes = [
    '1. Fasting Requirement: Minimum 10-12 hours overnight fasting mandatory for accurate lipid, fasting glucose, and metabolic profiling. Only plain water is permitted.',
    '2. Apparel & Footwear: Arrive in athletic/gym wear and sports running shoes suitable for treadmill VO2 testing and range-of-motion assessments.',
    '3. Stimulants & Hydration: Strictly avoid tea, coffee, energy drinks, nicotine, and alcohol for 12 hours prior. Drink 500ml plain water 1 hour prior.',
    '4. Medical Records: Carry previous medical prescriptions, lab reports, or ECGs if under active treatment for any chronic condition.',
    '5. Arrival & Verification: Arrive 15 minutes before your scheduled slot. Present this voucher on mobile or in print at front desk.'
  ];

  const noteBoxY = currentY;
  const noteBoxH = 19;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.2);
  doc.rect(leftMargin, noteBoxY, contentWidth, noteBoxH);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.2);
  doc.setTextColor(20, 20, 20);

  let lineY = noteBoxY + 3.2;
  notes.forEach((note) => {
    doc.text(note, leftMargin + 2, lineY);
    lineY += 3.3;
  });

  // ----------------------------------------------------
  // FOOTER (Page 1)
  // ----------------------------------------------------
  const footerY = pageHeight - 6;
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.15);
  doc.line(leftMargin, footerY - 2, leftMargin + contentWidth, footerY - 2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(100, 100, 100);
  doc.text('FITNESS WITH GOMZI · FG GROUP · CHECK KARO INDIA | CONFIDENTIAL CLINICAL INTAKE VOUCHER', leftMargin, footerY + 1);
  doc.text('Page 1 of 1', leftMargin + contentWidth, footerY + 1, { align: 'right' });

  return doc;
}

/**
 * Downloads the Health Score 100 PDF directly in the browser.
 * @param {Object} data 
 * @param {string} [filename] 
 */
export function downloadHealthScorePDF(data, filename) {
  const doc = createHealthScorePDF(data);
  const name = filename || `HealthScore100_${data.bookingId || Date.now()}.pdf`;
  doc.save(name);
}

/**
 * Generates and returns a Blob of the Health Score 100 PDF for uploading.
 * @param {Object} data 
 * @returns {Blob}
 */
export function getHealthScorePDFBlob(data) {
  const doc = createHealthScorePDF(data);
  return doc.output('blob');
}
