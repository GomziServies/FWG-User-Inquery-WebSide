import React, { useState, useEffect, useCallback } from 'react';
import {
  CONFIG,
  BRANCHES,
  OPTS,
  MULTI_SELECT_KEYS,
  PARQ_QUESTIONS,
  STEP_NAMES,
  getDaysList
} from '../data/constants';
import { getHealthScorePDFBlob, downloadHealthScorePDF } from '../utils/pdfGenerator';
import { shareBookingWithTracker, stopTracking } from '../utils/visitorTracking';

export default function BookingWizard() {
  const daysList = React.useMemo(() => getDaysList(), []);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    age: '',
    city: '',
    email: '',
    meds: '',
    injury: ''
  });

  const [singleSelect, setSingleSelect] = useState({
    gender: '',
    steroid: '',
    diet: '',
    activity: '',
    sleep: '',
    stress: '',
    habit: ''
  });

  const [multiSelect, setMultiSelect] = useState({
    goals: [],
    conds: []
  });

  const [parq, setParq] = useState({
    q1: '',
    q2: '',
    q3: ''
  });

  const [consent, setConsent] = useState({
    data: false,
    blood: false,
    content: false
  });
  const [trackingStopped, setTrackingStopped] = useState(false);

  const [branch, setBranch] = useState('');
  const [dayIndex, setDayIndex] = useState(-1);
  const [slot, setSlot] = useState('');
  const [bookedCounts, setBookedCounts] = useState({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [submittedData, setSubmittedData] = useState(null);
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyId = (idText) => {
    if (!idText) return;
    navigator.clipboard.writeText(idText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  // Fetch slot availability from fg-api
  const fetchSlotAvailability = useCallback((branchKey, dateIso) => {
    if (!branchKey || !dateIso) return null;
    const cacheKey = `${branchKey}|${dateIso}`;
    setSlotsLoading(true);

    const controller = new AbortController();
    const endpoint = `${CONFIG.API_URL}/public/v1/contact-inquiry/slots?branch=${encodeURIComponent(
      branchKey
    )}&date=${encodeURIComponent(dateIso)}`;

    fetch(endpoint, { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        const counts = json?.data?.counts || json?.counts || {};
        setBookedCounts((prev) => ({
          ...prev,
          [cacheKey]: counts
        }));
        setSlotsLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          // Fallback to SUBMIT_URL if configured
          if (CONFIG.SUBMIT_URL) {
            fetch(
              `${CONFIG.SUBMIT_URL}?action=slots&branch=${encodeURIComponent(
                branchKey
              )}&date=${encodeURIComponent(dateIso)}`
            )
              .then((r) => r.json())
              .then((d) => {
                setBookedCounts((prev) => ({
                  ...prev,
                  [cacheKey]: d.counts || {}
                }));
              })
              .catch(() => {});
          }
          setSlotsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!branch || dayIndex < 0) return;
    const selectedDay = daysList[dayIndex];
    if (!selectedDay) return;

    const cancel = fetchSlotAvailability(branch, selectedDay.iso);
    return () => {
      if (typeof cancel === 'function') cancel();
    };
  }, [branch, dayIndex, daysList, fetchSlotAvailability]);

  // Auto-deselect slot if newly fetched counts show that the chosen slot is full
  useEffect(() => {
    if (!slot || !branch || dayIndex < 0) return;
    const selectedDay = daysList[dayIndex];
    if (!selectedDay) return;
    const cacheKey = `${branch}|${selectedDay.iso}`;
    const counts = bookedCounts[cacheKey];
    if (counts && counts[slot] >= (CONFIG.SLOT_CAPACITY || 4)) {
      setSlot('');
      setErrorMessage(
        `Slot ${slot} is currently fully booked (${CONFIG.SLOT_CAPACITY}/${CONFIG.SLOT_CAPACITY}). Please choose an available time slot.`
      );
    }
  }, [bookedCounts, branch, dayIndex, daysList, slot]);

  const handleInputChange = (field, value) => {
    let cleanVal = value;
    if (field === 'phone') {
      // Keep the whole number, country code included (the CRM matches on the last 10 digits)
      cleanVal = cleanVal.replace(/\D/g, '').slice(0, 15);
    }
    setForm((prev) => ({ ...prev, [field]: cleanVal }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSingleSelect = (key, val) => {
    setSingleSelect((prev) => ({ ...prev, [key]: val }));
    if (errorMessage) setErrorMessage('');
  };

  const handleMultiSelect = (key, val) => {
    setMultiSelect((prev) => {
      let current = [...prev[key]];
      if (val === 'None') {
        current = current.includes('None') ? [] : ['None'];
      } else {
        current = current.filter((x) => x !== 'None');
        if (current.includes(val)) {
          current = current.filter((x) => x !== val);
        } else {
          current.push(val);
        }
      }
      return { ...prev, [key]: current };
    });
    if (errorMessage) setErrorMessage('');
  };

  const handleParqSelect = (qId, val) => {
    setParq((prev) => ({ ...prev, [qId]: val }));
    if (errorMessage) setErrorMessage('');
  };

  const handleConsentToggle = (field) => {
    setConsent((prev) => ({ ...prev, [field]: !prev[field] }));
    if (errorMessage) setErrorMessage('');
  };

  const validateCurrentStep = () => {
    if (step === 1) {
      if (form.name.trim().length < 2) return 'Please enter your full name.';
      if (!/^(?:[6-9]\d{9}|\d{11,15})$/.test(form.phone))
        return 'Please enter a valid WhatsApp number (10 digits, or with country code).';
      const numAge = parseInt(form.age, 10);
      if (!(numAge >= 12 && numAge <= 90)) return 'Please enter an age between 12 and 90.';
      if (form.city.trim().length < 2) return 'Please enter your city or area.';
      if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
        return 'Please enter a valid email address.';
      }
      if (!singleSelect.gender) return 'Please select your gender.';
    }

    if (step === 2) {
      if (!multiSelect.goals.length) return 'Please choose at least one goal.';
    }

    if (step === 3) {
      if (!multiSelect.conds.length) return 'Please select your conditions, or tap “None”.';
    }

    if (step === 4) {
      if (!singleSelect.diet || !singleSelect.activity || !singleSelect.sleep || !singleSelect.stress) {
        return 'Please answer diet, activity, sleep and stress.';
      }
    }

    if (step === 5) {
      if (!PARQ_QUESTIONS.every((q) => parq[q.id])) {
        return 'Please answer all three safety questions.';
      }
      if (!consent.data || !consent.blood) {
        return 'Please accept the two required consents to continue.';
      }
    }

    if (step === 6) {
      if (!branch) return 'Please choose your nearest branch.';
      if (dayIndex < 0 || !slot) return 'Please choose a day and a time slot.';
      const selectedDay = daysList[dayIndex];
      const cacheKey = selectedDay ? `${branch}|${selectedDay.iso}` : '';
      const counts = bookedCounts[cacheKey];
      if (counts && counts[slot] >= (CONFIG.SLOT_CAPACITY || 4)) {
        return `Selected time slot (${slot}) is fully booked (maximum ${CONFIG.SLOT_CAPACITY} persons). Please choose another slot.`;
      }
    }

    return '';
  };

  const handleNext = () => {
    const error = validateCurrentStep();
    if (error) {
      setErrorMessage(error);
      return;
    }
    setErrorMessage('');

    if (step === 6) {
      handleSubmitBooking();
      return;
    }

    setStep((prev) => prev + 1);
    const bookEl = document.getElementById('book');
    if (bookEl) {
      bookEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBack = () => {
    setErrorMessage('');
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleReset = () => {
    setStep(1);
    setForm({
      name: '',
      phone: '',
      age: '',
      city: '',
      email: '',
      meds: '',
      injury: ''
    });
    setSingleSelect({
      gender: '',
      steroid: '',
      diet: '',
      activity: '',
      sleep: '',
      stress: '',
      habit: ''
    });
    setMultiSelect({
      goals: [],
      conds: []
    });
    setParq({ q1: '', q2: '', q3: '' });
    setConsent({ data: false, blood: false, content: false });
    setBranch('');
    setDayIndex(-1);
    setSlot('');
    setBookingId('');
    setSending(false);
    setErrorMessage('');
  };

  const handleSubmitBooking = async () => {
    const generatedId = 'HS-' + Date.now().toString(36).toUpperCase().slice(-6);
    setBookingId(generatedId);

    const selectedBranchObj = BRANCHES.find((b) => b.key === branch) || BRANCHES[0];
    const selectedDayObj = daysList[dayIndex] || daysList[0];

    const hasSafetyFlag = PARQ_QUESTIONS.some((q) => parq[q.id] === 'Yes');

    const bookingData = {
      bookingId: generatedId,
      submittedAt: new Date().toISOString(),
      name: form.name.trim(),
      phone: form.phone,
      age: form.age,
      gender: singleSelect.gender,
      city: form.city.trim(),
      email: form.email.trim(),
      goals: multiSelect.goals,
      conditions: multiSelect.conds,
      medicines: form.meds.trim(),
      steroidUse: singleSelect.steroid || 'Never',
      injury: form.injury.trim() || 'None',
      diet: singleSelect.diet,
      activity: singleSelect.activity,
      sleep: singleSelect.sleep,
      stress: singleSelect.stress,
      smokingAlcohol: singleSelect.habit || 'Never',
      parqChestPain: parq.q1 || 'No',
      parqDizzy: parq.q2 || 'No',
      parqDoctorAdvice: parq.q3 || 'No',
      safetyFlag: hasSafetyFlag ? 'YES – gentle tests only' : 'No',
      consentData: consent.data ? 'Agreed' : 'No',
      consentBlood: consent.blood ? 'Agreed' : 'No',
      consentContent: consent.content ? 'Agreed' : 'Not agreed',
      branch: selectedBranchObj.name,
      branchKey: selectedBranchObj.key,
      branchAddress: selectedBranchObj.addr,
      date: selectedDayObj.iso,
      dateLabel: selectedDayObj.label,
      slot
    };

    setSubmittedData(bookingData);
    setSending(true);

    let uploadedFileUrl = '';

    // Step A: Generate PDF and upload to S3 via backend file-upload API
    try {
      const pdfBlob = getHealthScorePDFBlob(bookingData);
      const formData = new FormData();
      formData.append('files', pdfBlob, `HealthScore100_${generatedId}.pdf`);

      const uploadRes = await fetch(`${CONFIG.API_URL}/public/v1/file-upload`, {
        method: 'POST',
        body: formData
      });

      if (uploadRes.ok) {
        const uploadJson = await uploadRes.json();
        if (uploadJson?.data?.fileURLs?.length > 0) {
          uploadedFileUrl = uploadJson.data.fileURLs[0];
        }
      }
    } catch (uploadErr) {
      console.warn('PDF Upload to S3 failed, continuing with direct inquiry submission:', uploadErr);
    }

    // Step B: Human-readable comprehensive transcript message
    const formattedSummaryText = [
      '=== HEALTH SCORE 100 CLINICAL INTAKE VOUCHER ===',
      `Booking ID: ${generatedId}`,
      `Candidate: ${form.name.trim()} (${singleSelect.gender}, Age ${form.age})`,
      `WhatsApp: ${form.phone}`,
      `City / Area: ${form.city.trim()}`,
      `Email: ${bookingData.email}`,
      '',
      '--- APPOINTMENT DETAILS ---',
      `Branch: ${selectedBranchObj.name}`,
      `Address: ${selectedBranchObj.addr}`,
      `Date: ${selectedDayObj.label}`,
      `Slot: ${slot} (45 Minutes)`,
      '',
      '--- CLINICAL INTAKE & PROFILE ---',
      `Goals: ${multiSelect.goals.join(', ') || 'General Fitness'}`,
      `Conditions: ${multiSelect.conds.join(', ') || 'None'}`,
      `Medicines/Supplements: ${form.meds.trim() || 'None reported'}`,
      `Steroid/Hormone Use: ${singleSelect.steroid || 'Never'}`,
      `Past Surgery/Injury: ${form.injury.trim() || 'None reported'}`,
      '',
      '--- LIFESTYLE ASSESSMENT ---',
      `Diet Type: ${singleSelect.diet || '-'}`,
      `Physical Activity: ${singleSelect.activity || '-'}`,
      `Sleep: ${singleSelect.sleep || '-'}`,
      `Stress Level: ${singleSelect.stress || '-'}`,
      `Smoking / Alcohol: ${singleSelect.habit || 'Never'}`,
      '',
      '--- PAR-Q EXERCISE SAFETY CLEARANCE ---',
      `Chest Pain During Activity: ${parq.q1 || 'No'}`,
      `Dizziness / Fainting: ${parq.q2 || 'No'}`,
      `Doctor Advised Against Exercise: ${parq.q3 || 'No'}`,
      `Safety Status: ${hasSafetyFlag ? 'ATTENTION NEEDED (Gentle tests only)' : 'CLEARED (Standard tests)'}`,
      '',
      '--- LEGAL CONSENTS ---',
      `Health Data Storage: Agreed`,
      `Blood Sample Testing: Agreed`,
      `Anonymous Research: ${consent.content ? 'Agreed' : 'Not agreed'}`
    ].join('\n');

    // Step C: Structured details payload
    const structuredDetails = {
      ...bookingData,
      uploadedFileUrl: uploadedFileUrl || null
    };

    // Confirming the booking is the visitor's agreement (notice above the button): share the booking's contact
    // details with the visitor tracker first, so the CRM lead exists and this inquiry joins it (one FWG lead).
    const inquirySubject = `Health Score 100 Free Check - ${selectedBranchObj.name}`;
    const visitorId = await shareBookingWithTracker(
      { name: form.name.trim(), phone: form.phone, email: bookingData.email, city: form.city.trim() },
      inquirySubject
    );
    if (visitorId) structuredDetails.visitor_id = visitorId;

    // Step D: Submit to fg-api contact-inquiry
    try {
      const inquiryPayload = {
        name: form.name.trim(),
        email: bookingData.email,
        mobile: form.phone,
        subject: inquirySubject,
        source: 'https://fitnesswithgomzi.com/health-score',
        message: formattedSummaryText,
        file: uploadedFileUrl || undefined,
        files: uploadedFileUrl
          ? [{ url: uploadedFileUrl, remark: 'Health Score Booking Voucher (PDF)' }]
          : undefined,
        details: structuredDetails
      };

      const apiRes = await fetch(`${CONFIG.API_URL}/public/v1/contact-inquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiryPayload)
      });

      const apiJson = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok) {
        setSending(false);
        const errText =
          apiJson?.message || 'The selected time slot is fully booked. Please choose another slot.';
        setErrorMessage(errText);
        if (selectedBranchObj.key && selectedDayObj.iso) {
          fetchSlotAvailability(selectedBranchObj.key, selectedDayObj.iso);
        }
        setSlot('');
        return;
      }
    } catch (apiErr) {
      console.warn('API submission error:', apiErr);
    }

    // Step E: Optional Google Apps Script fallback if provided
    if (CONFIG.SUBMIT_URL) {
      try {
        await fetch(CONFIG.SUBMIT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(bookingData)
        });
      } catch (err) {
        console.warn('Google Apps Script backup sync error:', err);
      }
    }

    setSending(false);

    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'healthscore_booking',
        branch: selectedBranchObj.name,
        slot: slot
      });
    }

    setStep(7);
    const bookEl = document.getElementById('book');
    if (bookEl) {
      bookEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Automatically trigger instant download of the Health Score 100 Clinical PDF slip
    try {
      setTimeout(() => {
        downloadHealthScorePDF(bookingData);
      }, 350);
    } catch (pdfErr) {
      console.warn('Auto PDF download trigger error:', pdfErr);
    }
  };

  const renderChipGroup = (key) => {
    const isMulti = MULTI_SELECT_KEYS[key];
    const options = OPTS[key] || [];

    return (
      <div className="chips">
        {options.map((opt) => {
          const isSelected = isMulti
            ? multiSelect[key].includes(opt)
            : singleSelect[key] === opt;

          return (
            <button
              type="button"
              key={opt}
              className="chip"
              aria-pressed={isSelected}
              onClick={() => (isMulti ? handleMultiSelect(key, opt) : handleSingleSelect(key, opt))}
            >
              {opt}
            </button>
          );
        })}
      </div>
    );
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>Your basic details</h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
                We’ll send your booking confirmation on WhatsApp.
              </span>
            </div>

            <div className="fgrid">
              <label className="field">
                Full name *
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Rahul Patel"
                  value={form.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
              </label>

              <label className="field">
                WhatsApp number *
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={15}
                  autoComplete="tel"
                  placeholder="Mobile number (country code optional)"
                  value={form.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                />
              </label>

              <label className="field">
                Age *
                <input
                  type="number"
                  inputMode="numeric"
                  min="12"
                  max="90"
                  placeholder="Years"
                  value={form.age}
                  onChange={(e) => handleInputChange('age', e.target.value)}
                />
              </label>

              <label className="field">
                City / area *
                <input
                  type="text"
                  autoComplete="address-level2"
                  placeholder="e.g. Vesu, Surat"
                  value={form.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                />
              </label>

              <label className="field">
                Email *
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                />
              </label>
            </div>

            <div className="q">
              <span>Gender *</span>
              {renderChipGroup('gender')}
            </div>
          </>
        );

      case 2:
        return (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>What would you like to improve?</h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>Select all that apply.</span>
            </div>
            {renderChipGroup('goals')}
          </>
        );

      case 3:
        return (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>Your health history</h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
                Everything you share here is confidential.
              </span>
            </div>

            <div className="q">
              <span>Any existing conditions? *</span>
              {renderChipGroup('conds')}
            </div>

            <label className="field">
              Current medicines or supplements (optional)
              <input
                type="text"
                placeholder="e.g. Metformin, Vitamin D, whey protein"
                value={form.meds}
                onChange={(e) => handleInputChange('meds', e.target.value)}
              />
            </label>

            <div className="q">
              <span>Do you use steroids or hormones? (confidential)</span>
              {renderChipGroup('steroid')}
            </div>

            <label className="field">
              Surgery or injury in the last 12 months? (optional)
              <input
                type="text"
                placeholder="Leave blank if none"
                value={form.injury}
                onChange={(e) => handleInputChange('injury', e.target.value)}
              />
            </label>
          </>
        );

      case 4:
        return (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>Your lifestyle</h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>Quick taps, no wrong answers.</span>
            </div>

            <div className="q">
              <span>Diet type *</span>
              {renderChipGroup('diet')}
            </div>

            <div className="q">
              <span>Daily activity *</span>
              {renderChipGroup('activity')}
            </div>

            <div className="q">
              <span>Sleep per night *</span>
              {renderChipGroup('sleep')}
            </div>

            <div className="q">
              <span>Stress level *</span>
              {renderChipGroup('stress')}
            </div>

            <div className="q">
              <span>Smoking or alcohol</span>
              {renderChipGroup('habit')}
            </div>
          </>
        );

      case 5: {
        const hasWarning = PARQ_QUESTIONS.some((q) => parq[q.id] === 'Yes');
        return (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>Safety check &amp; consent</h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
                This helps our team choose the right tests for you.
              </span>
            </div>

            {PARQ_QUESTIONS.map((q) => (
              <div className="parq" key={q.id}>
                <span>{q.text}</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['Yes', 'No'].map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      className="chip"
                      aria-pressed={parq[q.id] === opt}
                      onClick={() => handleParqSelect(q.id, opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {hasWarning && (
              <div className="warn">
                Thanks for telling us. You can still book. Our team will skip intense tests and keep your check gentle and safe.
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '4px' }}>
              <label className="check">
                <input
                  type="checkbox"
                  checked={consent.data}
                  onChange={() => handleConsentToggle('data')}
                />
                <span>
                  I agree that my health information is stored securely and used only for my health check. *
                </span>
              </label>

              <label className="check">
                <input
                  type="checkbox"
                  checked={consent.blood}
                  onChange={() => handleConsentToggle('blood')}
                />
                <span>I agree to a blood sample being collected by the partner lab. *</span>
              </label>

              <label className="check">
                <input
                  type="checkbox"
                  checked={consent.content}
                  onChange={() => handleConsentToggle('content')}
                />
                <span>Optional: my results may be used anonymously for health awareness.</span>
              </label>
            </div>
          </>
        );
      }

      case 6: {
        const selectedDay = daysList[dayIndex];
        const cacheKey = selectedDay ? `${branch}|${selectedDay.iso}` : '';
        const counts = bookedCounts[cacheKey];

        return (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>Choose your branch, day &amp; slot</h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
                Morning slots only, because the blood test needs fasting. Each visit takes 45 minutes.
              </span>
            </div>

            <div className="q">
              <span>Choose your nearest branch *</span>
              <div className="chips">
                {BRANCHES.map((b) => (
                  <button
                    type="button"
                    key={b.key}
                    className="chip"
                    aria-pressed={branch === b.key}
                    onClick={() => {
                      setBranch(b.key);
                      setSlot('');
                    }}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="q">
              <span>Choose your day *</span>
              <div className="days">
                {daysList.map((d, i) => (
                  <button
                    type="button"
                    key={d.iso}
                    className="day"
                    aria-pressed={dayIndex === i}
                    onClick={() => {
                      setDayIndex(i);
                      setSlot('');
                    }}
                  >
                    <small>{d.wd}</small>
                    <b>{d.num}</b>
                    <small>{d.mon}</small>
                  </button>
                ))}
              </div>
            </div>

            {!branch || dayIndex < 0 ? (
              <div
                style={{
                  padding: '18px',
                  borderRadius: '14px',
                  border: '1px dashed var(--line2)',
                  fontSize: '14px',
                  color: 'var(--muted)',
                  textAlign: 'center'
                }}
              >
                Select a branch and a day to see available time slots.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink)' }}>
                    Available Time Slots (Max {CONFIG.SLOT_CAPACITY} Persons Per Slot)
                  </span>
                  {slotsLoading && (
                    <span style={{ fontSize: '12px', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <span className="spinner-dot" /> Checking live slot status...
                    </span>
                  )}
                </div>
                <div className="slots">
                  {CONFIG.SLOT_TIMES.map((t) => {
                    const booked = (counts && counts[t]) || 0;
                    const capacity = CONFIG.SLOT_CAPACITY || 4;
                    const seatsLeft = Math.max(0, capacity - booked);
                    const isFull = booked >= capacity;

                    return (
                      <button
                        type="button"
                        key={t}
                        className={`slot ${isFull ? 'slot-full' : ''}`}
                        disabled={isFull}
                        aria-pressed={slot === t}
                        onClick={() => setSlot(t)}
                        title={
                          isFull
                            ? `Full: ${booked}/${capacity} booked`
                            : `${seatsLeft} of ${capacity} seats remaining`
                        }
                      >
                        <b>{t}</b>
                        <div className="slot-fulfillment">
                          <span
                            className={`slot-count-badge ${
                              isFull ? 'full' : booked > 0 ? 'partial' : 'empty'
                            }`}
                          >
                            {booked} / {capacity} Booked
                          </span>
                        </div>
                        <small className="slot-availability-text">
                          {isFull
                            ? '4 / 4 Full'
                            : seatsLeft === 1
                            ? 'Only 1 seat left'
                            : `${seatsLeft} seats left`}
                        </small>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        );
      }

      default:
        return null;
    }
  };

  if (step === 7) {
    const selectedBranchObj = BRANCHES.find((b) => b.key === branch) || BRANCHES[0];
    const selectedDayObj = daysList[dayIndex] || daysList[0];
    const firstName = form.name.trim().split(' ')[0] || 'there';

    const waShareText = encodeURIComponent(
      `I just booked my free Health Score 100 check with Fitness with Gomzi. Booking ID: ${bookingId}, ${selectedDayObj?.label} at ${slot}, ${selectedBranchObj.name}.`
    );

    const mapSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `Fitness With Gomzi ${selectedBranchObj.name} ${selectedBranchObj.addr}`
    )}`;

    return (
      <div className="book">
        <div className="book-side">
          <span className="eyebrow" style={{ color: 'var(--lime)' }}>
            BOOKING CONFIRMED
          </span>
          <h2 style={{ margin: 0, fontSize: '34px', lineHeight: 1.15 }}>You’re all set!</h2>
          <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.6, color: 'var(--onDark)' }}>
            We look forward to seeing you at your scheduled check. Keep your WhatsApp handy for slot confirmation and prep instructions.
          </p>

          <div
            style={{
              marginTop: 'auto',
              padding: '20px',
              borderRadius: '16px',
              background: 'var(--dark2)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--lime)', letterSpacing: '.06em', textTransform: 'uppercase' }}>
                NEED TO RESCHEDULE?
              </span>
            </div>
            <span style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--tint)' }}>
              Message our support desk anytime on WhatsApp with your Booking ID:
            </span>
            <a
              href={`https://wa.me/918866842520?text=${encodeURIComponent(
                `Hello FWG, I need to reschedule my Health Score 100 appointment (Booking ID: ${bookingId}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: '#fff',
                background: 'rgba(155, 192, 40, 0.15)',
                border: '1px solid rgba(155, 192, 40, 0.35)',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                marginTop: '4px',
                width: 'fit-content'
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--lime)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>+91 88668 42520</span>
            </a>
          </div>
        </div>

        <div className="book-main">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Top Greeting & Confirmation Icon */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: 'var(--tint)',
                  border: '2px solid var(--lime)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5B7A0E"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <h3 style={{ margin: 0, fontSize: '28px', color: 'var(--ink)' }}>You’re booked, {firstName}!</h3>
                <span style={{ fontSize: '15px', lineHeight: 1.5, color: 'var(--muted)' }}>
                  Check your email for confirmation and join our WhatsApp community for further updates and important instructions.
                </span>
              </div>
            </div>

            {/* Redesigned Clinical Appointment Pass Card */}
            <div
              style={{
                border: '1.5px solid var(--line)',
                borderRadius: '20px',
                overflow: 'hidden',
                background: '#fff',
                boxShadow: '0 12px 32px -8px rgba(11, 18, 16, 0.08)'
              }}
            >
              {/* Header Bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px 22px',
                  background: 'linear-gradient(135deg, #0B1210 0%, #15221D 100%)',
                  color: '#fff',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: 'rgba(155, 192, 40, 0.16)',
                      border: '1px solid rgba(155, 192, 40, 0.35)',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#9BC028',
                      letterSpacing: '.06em',
                      textTransform: 'uppercase'
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: '#9BC028'
                      }}
                    />
                    Confirmed Booking
                  </span>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', letterSpacing: '.1em', color: 'var(--onDark2)', fontWeight: 600 }}>
                    BOOKING ID:
                  </span>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.14)',
                      padding: '4px 10px',
                      borderRadius: '8px'
                    }}
                  >
                    <span className="disp" style={{ fontSize: '16px', fontWeight: 800, color: 'var(--lime)', letterSpacing: '0.04em' }}>
                      {bookingId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyId(bookingId)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        color: copied ? 'var(--lime)' : 'var(--onDark2)',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title="Copy Booking ID"
                    >
                      {copied ? (
                        <span style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--lime)' }}>Copied!</span>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* 3 Balanced Metric Stat Boxes */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: '12px',
                  padding: '18px 20px 14px'
                }}
              >
                {/* Date Box */}
                <div
                  style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--deep)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                      <line x1="16" x2="16" y1="2" y2="6" />
                      <line x1="8" x2="8" y1="2" y2="6" />
                      <line x1="3" x2="21" y1="10" y2="10" />
                    </svg>
                    Appointment Date
                  </div>
                  <b style={{ fontSize: '15px', color: 'var(--ink)' }}>{selectedDayObj?.label}</b>
                  <span style={{ fontSize: '11px', color: 'var(--deep)', fontWeight: 600 }}>10–12h Fasting Required</span>
                </div>

                {/* Time Box */}
                <div
                  style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--deep)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    Scheduled Slot
                  </div>
                  <b style={{ fontSize: '15px', color: 'var(--ink)' }}>{slot}</b>
                  <span style={{ fontSize: '11px', color: 'var(--muted)' }}>45 Min · 9 Clinical Stations</span>
                </div>

                {/* Candidate Box */}
                <div
                  style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--deep)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    Registered Candidate
                  </div>
                  <b style={{ fontSize: '15px', color: 'var(--ink)' }}>{form.name.trim() || firstName}</b>
                  <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{form.phone}</span>
                </div>
              </div>

              {/* Full Width Branch & Center Box */}
              <div style={{ padding: '0 20px 18px' }}>
                <div
                  style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    borderRadius: '12px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px'
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'var(--tint)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px'
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--deep)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.05em' }}>
                        Assigned Clinical Centre
                      </span>
                      <a
                        href={mapSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: 'var(--deep)',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <span>Open in Google Maps</span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    </div>
                    <b style={{ fontSize: '15px', color: 'var(--ink)' }}>{selectedBranchObj.name}</b>
                    <span style={{ fontSize: '13px', lineHeight: 1.5, color: 'var(--muted)' }}>{selectedBranchObj.addr}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Preparation & Fasting Checklist Card */}
            <div
              style={{
                background: 'var(--bg)',
                border: '1px solid var(--line)',
                borderRadius: '16px',
                padding: '18px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--deep)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                </svg>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--ink)', letterSpacing: '.04em', textTransform: 'uppercase' }}>
                  Fasting & Pre-Check Instructions
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '10px'
                }}
              >
                {[
                  {
                    title: '10–12h Overnight Fasting',
                    desc: 'Only plain water is allowed. Strictly avoid morning tea, coffee, milk, or breakfast.'
                  },
                  {
                    title: 'Sportswear & Athletic Shoes',
                    desc: 'Wear comfortable athletic attire suitable for treadmill VO2 & mobility stations.'
                  },
                  {
                    title: 'Carry Previous Medical Reports',
                    desc: 'Bring current prescriptions, recent blood reports, or doctor notes if any.'
                  },
                  {
                    title: 'Avoid Stimulants / Alcohol',
                    desc: 'No alcohol, energy drinks, or heavy workouts for 24 hours prior to check.'
                  }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      background: '#fff',
                      border: '1px solid var(--line)',
                      borderRadius: '10px',
                      padding: '10px 12px'
                    }}
                  >
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: 'var(--tint)',
                        color: 'var(--deep)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        fontWeight: 800,
                        flexShrink: 0,
                        marginTop: '1px'
                      }}
                    >
                      ✓
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink)' }}>{item.title}</span>
                      <span style={{ fontSize: '12px', lineHeight: 1.45, color: 'var(--muted)' }}>{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons Bar */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => submittedData && downloadHealthScorePDF(submittedData)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 700,
                  boxShadow: '0 8px 24px -4px rgba(155, 192, 40, 0.45)'
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Download My Report Slip (PDF)</span>
              </button>

              <a
                className="btn btn-ghost"
                href={`https://wa.me/?text=${waShareText}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  borderColor: 'var(--line)'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#25D366" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span>Share on WhatsApp</span>
              </a>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleReset}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  borderColor: 'var(--line)'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" y1="8" x2="19" y2="14" />
                  <line x1="22" y1="11" x2="16" y2="11" />
                </svg>
                <span>Book for a family member</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const completionPct = Math.round((step / 6) * 100);

  return (
    <section id="book" className="wrap" style={{ paddingTop: '80px', paddingBottom: '96px' }}>
      <div className="book">
        <div className="book-side">
          <span className="eyebrow" style={{ color: 'var(--lime)' }}>
            BOOK YOUR FREE CHECK
          </span>
          <h2 style={{ margin: 0, fontSize: '34px', lineHeight: 1.15 }}>Reserve your 45-minute slot.</h2>
          <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.6, color: 'var(--onDark)' }}>
            Takes about 3 minutes. Your details stay private and are only used for your health check.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '8px' }}>
            {STEP_NAMES.map((name, idx) => {
              const stepNum = idx + 1;
              const isPast = step > stepNum;
              const isCurrent = step === stepNum;
              const cls = isPast ? 'stp done' : isCurrent ? 'stp on' : 'stp';

              return (
                <div className={cls} key={name}>
                  <span className="n">{isPast ? '✓' : stepNum}</span>
                  <span>{name}</span>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 'auto',
              padding: '18px',
              borderRadius: '16px',
              background: 'var(--dark2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lime)' }}>BEFORE YOU COME</span>
            <span style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--tint)' }}>
              Fast for 10–12 hours (water is fine), wear sportswear and shoes, and bring any old reports and your medicine list.
            </span>
          </div>
        </div>

        <div className="book-main" aria-live="polite">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--muted)' }}>
              <span>
                Step {step} of 6 · {STEP_NAMES[step - 1]}
              </span>
              <span>{completionPct}%</span>
            </div>
            <div className="prog">
              <i style={{ width: `${completionPct}%` }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {renderStepContent()}
          </div>

          {errorMessage && (
            <div className="err" role="alert">
              {errorMessage}
            </div>
          )}

          {step === 6 && (
            <p style={{ margin: '0 0 12px', fontSize: '12.5px', lineHeight: 1.55, color: 'var(--muted)' }}>
              By confirming you agree that Fitness With Gomzi saves your details and your activity on this site (pages
              viewed, how you found us) so our team can follow up.{' '}
              <button
                type="button"
                onClick={() => {
                  stopTracking();
                  setTrackingStopped(true);
                }}
                style={{ background: 'none', border: 0, padding: 0, color: 'inherit', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}
              >
                {trackingStopped ? 'Tracking stopped on this device' : 'Stop tracking on this device'}
              </button>
            </p>
          )}

          <div className="navrow">
            {step > 1 ? (
              <button type="button" className="btn btn-ghost" onClick={handleBack}>
                Back
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              className="btn btn-dark"
              style={{ minWidth: '180px' }}
              disabled={sending}
              onClick={handleNext}
            >
              {sending ? 'Booking…' : step === 6 ? 'Confirm free booking' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
