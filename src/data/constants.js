export const CONFIG = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:80',
  SUBMIT_URL: import.meta.env.VITE_SUBMIT_URL || '',
  VIDEO_URL: import.meta.env.VITE_VIDEO_URL || '',
  SLOT_CAPACITY: 10,
  SLOT_TIMES: ['6:30 AM - 7:30 AM'],
  DAYS_AHEAD: 10,
  CLOSED_WEEKDAYS: [],
  ADMIN_WHATSAPP: '918866842520'
};

export const EXTRA_FAMILY_PERSON_AMOUNT = 449;
export const MAX_HEALTH_SCORE_PEOPLE = CONFIG.SLOT_CAPACITY;

export const HEALTH_SCORE_PACKAGES = [
  { people: 1, amount: 579, label: 'Single', description: '1 Person' },
  { people: 2, amount: 999, label: 'Couple', description: '2 People', popular: true },
  { people: 3, amount: 1399, label: 'Trio', description: '3 People' },
  { people: 4, amount: 1799, label: 'Family', description: 'For 4 people' }
];

export function getHealthScorePackage(people) {
  const count = Number(people);
  const familyPkg = HEALTH_SCORE_PACKAGES.find((item) => item.people === 4);
  if (familyPkg && Number.isInteger(count) && count >= 4 && count <= MAX_HEALTH_SCORE_PEOPLE) {
    const extraPeople = count - 4;
    return {
      ...familyPkg,
      basePeople: 4,
      extraPeople,
      people: count,
      amount: familyPkg.amount + extraPeople * EXTRA_FAMILY_PERSON_AMOUNT,
      description: extraPeople > 0 ? `${count} people (4 + ${extraPeople} extra)` : familyPkg.description
    };
  }
  return HEALTH_SCORE_PACKAGES.find((item) => item.people === count) || HEALTH_SCORE_PACKAGES[0];
}

export const BRANCHES = [
  {
    key: 'Adajan',
    name: 'Adajan Branch',
    addr: '228, Time Square, Gaurav Path Road, TP 10 Main Road, Opp. Shree Bharti Residency, Surat, Gujarat – 394510'
  },
  {
    key: 'Katargam',
    name: 'Katargam Branch',
    addr: '323, 3rd Floor, Laxmi Enclave-1, Opposite Gajera School, Katargam, Surat, Gujarat – 395004'
  },
  {
    key: 'Vesu',
    name: 'Vesu Branch',
    addr: 'M-11 & M-12, 2nd Floor, Safal Square, Opp. Prime Shoppers, Vesu, Rundh, Surat, Gujarat – 395007'
  }
];

export const HEAD_OFFICE = {
  name: 'Katargam Head Office',
  addr: '2, GOMZI Abhushan Bungalows, Char Rasta, near Alkapuri, Shraddha Society, Katargam, Surat, Gujarat 395008'
};

export const STATIONS = [
  { time: '0–3 MIN', name: 'Check-in', desc: 'Confirm details and consent' },
  { time: '3–8 MIN', name: 'Blood sample', desc: 'By partner lab, then a light snack' },
  { time: '8–12 MIN', name: 'Vitals', desc: 'BP, heart rate, oxygen level' },
  { time: '12–18 MIN', name: 'Body scan', desc: 'Measurements and body composition' },
  { time: '18–24 MIN', name: 'Posture & mobility', desc: 'Posture photos and flexibility' },
  { time: '24–32 MIN', name: 'Strength', desc: 'Grip, push-ups, plank, legs' },
  { time: '32–38 MIN', name: 'Stamina', desc: 'Step test and heart-rate recovery' },
  { time: '38–42 MIN', name: 'Balance & lungs', desc: 'Balance and peak flow' },
  { time: '42–45 MIN', name: 'Your Fitness Card', desc: 'Score handed over, report day booked' }
];

export const SCORE_BREAKDOWN = [
  { name: 'Blood markers', points: 35 },
  { name: 'Body composition', points: 15 },
  { name: 'Strength', points: 10 },
  { name: 'Stamina / VO2 max', points: 10 },
  { name: 'Vitals', points: 10 },
  { name: 'Lifestyle', points: 10 },
  { name: 'Posture, mobility & balance', points: 10 }
];

export const OPTS = {
  gender: ['Male', 'Female', 'Prefer not to say'],
  goals: [
    'Fat loss',
    'Muscle gain',
    'Better stamina',
    'Manage blood sugar / BP',
    'PCOS or thyroid',
    'General health check',
    'Bodybuilding / prep',
    'Recovering from illness'
  ],
  conds: [
    'None',
    'Diabetes',
    'High BP',
    'Thyroid',
    'PCOS',
    'High cholesterol',
    'Heart condition',
    'Asthma',
    'Joint or back pain',
    'Fatty liver'
  ],
  steroid: ['Never', 'In the past', 'Currently'],
  diet: ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan'],
  activity: ['Mostly sitting', 'Lightly active', 'Exercise 3–4×/week', 'Daily training'],
  sleep: ['Under 5 h', '5–6 h', '7–8 h', 'Over 8 h'],
  stress: ['Low', 'Moderate', 'High'],
  habit: ['Never', 'Occasionally', 'Regularly']
};

export const MULTI_SELECT_KEYS = {
  goals: true,
  conds: true
};

export const PARQ_QUESTIONS = [
  { id: 'q1', text: 'Do you ever feel chest pain during physical activity?' },
  { id: 'q2', text: 'Have you fainted or felt dizzy during exercise in the past year?' },
  { id: 'q3', text: 'Has a doctor ever advised you to avoid exercise?' }
];

export const STEP_NAMES = ['People & Package', 'Day & Slot'];

export const TARGET_AUDIENCE = [
  {
    title: 'Working professionals',
    desc: 'Long sitting hours, stress, low energy, back pain or weight gain.'
  },
  {
    title: 'Women’s health',
    desc: 'PCOS, thyroid, hair fall, fatigue or low haemoglobin.'
  },
  {
    title: 'Blood Sugar, BP & cholesterol',
    desc: 'Diabetic, pre-diabetic or with a family history of heart issues.'
  },
  {
    title: 'Gym-goers & athletes',
    desc: 'Track your progress, deficiencies and recovery with real data.'
  },
  {
    title: 'Supplement or steroid users',
    desc: 'Test before you take. Check your liver, lipids and hormones, confidentially.'
  },
  {
    title: 'Parents & seniors',
    desc: 'Muscle loss, balance, joint pain, Vitamin D and B12 levels.'
  }
];

export const FAQS = [
  {
    q: 'Can I enquire before booking a test?',
    a: 'Yes. Call 88668 42520 or chat with our team on WhatsApp to ask about blood tests, packages and branch appointments. Payment is only required when you confirm an appointment.'
  },
  {
    q: 'How much does it cost?',
    a: 'Packages are ₹579 for 1 person, ₹999 for 2 people, ₹1,399 for 3 people, and ₹1,799 for 4 people (+₹449 per extra person, up to 10 people). Payment is required to confirm the appointment.'
  },
  {
    q: 'Is there any pressure to buy a program?',
    a: 'No. Your report is yours to keep. If you want help improving your score, our team can explain the options, and the choice is completely yours.'
  },
  {
    q: 'Do I need to be fasting?',
    a: 'Yes, 10–12 hours of fasting is needed for accurate blood results. Water is fine. We’ll give you a light snack right after your blood sample.'
  },
  {
    q: 'Which lab runs the blood test?',
    a: 'Blood samples are collected and processed by our certified diagnostic partner lab.'
  },
  {
    q: 'When will I get my full report?',
    a: 'You get your Fitness Card before you leave. The full Health Report Card with blood results is ready in 24–48 hours, explained in a free counselling session.'
  },
  {
    q: 'Is this a medical diagnosis?',
    a: 'No. It’s a health and fitness screening. If anything needs medical attention, we’ll recommend you consult a doctor.'
  }
];

export function getDaysList(daysAhead = CONFIG.DAYS_AHEAD, closedDays = CONFIG.CLOSED_WEEKDAYS) {
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const out = [];
  const now = new Date();

  for (let i = 1; out.length < daysAhead && i < 40; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (closedDays.includes(d.getDay())) continue;
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({
      wd: wd[d.getDay()],
      num: d.getDate(),
      mon: mo[d.getMonth()],
      iso,
      label: `${wd[d.getDay()]}, ${d.getDate()} ${mo[d.getMonth()]} ${d.getFullYear()}`
    });
  }
  return out;
}

export function getGoogleMapsUrl(address) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Fitness with Gomzi ' + address)}`;
}
