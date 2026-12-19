import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  CONFIG,
  BRANCHES,
  STEP_NAMES,
  HEALTH_SCORE_PACKAGES,
  EXTRA_FAMILY_PERSON_AMOUNT,
  MAX_HEALTH_SCORE_PEOPLE,
  getHealthScorePackage,
  getDaysList
} from '../data/constants';
import { getHealthScorePDFBlob } from '../utils/pdfGenerator';
import { downloadPaymentReceiptPDF } from '../utils/paymentReceipt';
import BookingParticipants, { BookingParticipantSummary } from './BookingParticipants';
import {
  createEmptyParticipant,
  createParticipantDrafts,
  getBookingParticipants,
  getParticipantFieldErrors,
  validateBookingParticipants,
  formatParticipantSummary,
  hasPackageCapacity
} from '../utils/bookingParticipants';

export default function BookingWizard({ packagePeople, setPackagePeople, participantDrafts, setParticipantDrafts }) {
  const daysList = React.useMemo(() => getDaysList(), []);
  const participants = getBookingParticipants(participantDrafts, packagePeople);
  const form = participants[0];
  const selectedPackage = getHealthScorePackage(packagePeople);

  const [step, setStep] = useState(1);
  const [payment, setPayment] = useState(null);

  const [branch, setBranch] = useState('');
  const [dayIndex, setDayIndex] = useState(-1);
  const [slot, setSlot] = useState('');
  const [bookedCounts, setBookedCounts] = useState({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [submittedData, setSubmittedData] = useState(null);
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showStep1Errors, setShowStep1Errors] = useState(false);
  const [copied, setCopied] = useState(false);
  const pendingInquiryIdRef = useRef('');
  const pendingLeadPromiseRef = useRef(null);

  const step1FieldErrors = React.useMemo(
    () => (showStep1Errors ? getParticipantFieldErrors(participantDrafts, packagePeople) : []),
    [showStep1Errors, participantDrafts, packagePeople]
  );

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
    )}&date=${encodeURIComponent(dateIso)}&bookingType=health-score`;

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
    if (counts && !hasPackageCapacity(counts[slot] || 0, CONFIG.SLOT_CAPACITY, packagePeople)) {
      setSlot('');
      setErrorMessage(
        `Slot ${slot} does not have enough places for ${packagePeople} ${packagePeople === 1 ? 'person' : 'people'}. Please choose another time slot.`
      );
    }
  }, [bookedCounts, branch, dayIndex, daysList, slot, packagePeople]);

  const handleParticipantChange = (index, field, value) => {
    let cleanVal = value;
    if (field === 'phone') {
      cleanVal = cleanVal.replace(/\D/g, '').slice(-10);
    }
    setParticipantDrafts((previous) => {
      const next = Array.from(
        { length: Math.max(previous.length, index + 1) },
        (_, personIndex) => previous[personIndex] || createEmptyParticipant()
      );
      next[index] = { ...next[index], [field]: cleanVal };
      return next;
    });
    if (errorMessage) setErrorMessage('');
  };

  const handleAddFamilyMember = () => {
    if (packagePeople < 4 || packagePeople >= MAX_HEALTH_SCORE_PEOPLE) return;
    const nextCount = packagePeople + 1;
    setParticipantDrafts((previous) => {
      if (previous.length >= nextCount) return previous;
      return [
        ...previous,
        ...Array.from({ length: nextCount - previous.length }, () => createEmptyParticipant())
      ];
    });
    setPackagePeople(nextCount);
    setShowStep1Errors(false);
    if (errorMessage) setErrorMessage('');
  };

  const handleRemoveFamilyMember = (index) => {
    if (index < 4 || packagePeople <= 4) return;
    setParticipantDrafts((previous) => {
      const filtered = previous.filter((_, personIndex) => personIndex !== index);
      while (filtered.length < 4) filtered.push(createEmptyParticipant());
      return filtered;
    });
    setPackagePeople((previous) => Math.max(4, previous - 1));
    setShowStep1Errors(false);
    if (errorMessage) setErrorMessage('');
  };

  const validateCurrentStep = () => {
    if (step === 1) {
      return validateBookingParticipants(participantDrafts, packagePeople);
    }

    if (step === 2) {
      if (!branch) return 'Please choose your nearest branch.';
      if (dayIndex < 0 || !slot) return 'Please choose a day and a time slot.';
      const selectedDay = daysList[dayIndex];
      const cacheKey = selectedDay ? `${branch}|${selectedDay.iso}` : '';
      const counts = bookedCounts[cacheKey];
      if (counts && !hasPackageCapacity(counts[slot] || 0, CONFIG.SLOT_CAPACITY, packagePeople)) {
        return `Selected time slot (${slot}) does not have enough places for ${packagePeople} ${packagePeople === 1 ? 'person' : 'people'}. Please choose another slot.`;
      }
    }

    return '';
  };

  const handleNext = () => {
    if (step === 1) {
      setShowStep1Errors(true);
    }
    const error = validateCurrentStep();
    if (error) {
      if (step === 1) {
        const allErrs = getParticipantFieldErrors(participantDrafts, packagePeople);
        const invalidCount = allErrs.reduce((sum, item) => sum + (item.name ? 1 : 0) + (item.phone ? 1 : 0) + (item.email ? 1 : 0), 0);
        setErrorMessage(
          invalidCount > 1
            ? `Please fix the ${invalidCount} highlighted fields above to continue.`
            : error
        );
      } else {
        setErrorMessage(error);
      }
      return;
    }
    setErrorMessage('');
    setShowStep1Errors(false);

    if (step === 2) {
      startPayment();
      return;
    }

    if (step === 1) {
      void capturePendingLead({ bookingStage: 'details_entered' });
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
    setParticipantDrafts(createParticipantDrafts());
    setBranch('');
    setDayIndex(-1);
    setSlot('');
    setPackagePeople(1);
    setPayment(null);
    setBookingId('');
    setSubmittedData(null);
    setSending(false);
    setErrorMessage('');
    setShowStep1Errors(false);
    pendingInquiryIdRef.current = '';
    pendingLeadPromiseRef.current = null;
  };

  const capturePendingLead = ({
    bookingStage = 'details_entered',
    pendingBookingRef = '',
    razorpayOrderId = '',
  } = {}) => {
    const run = async () => {
      const selectedBranchObj = BRANCHES.find((b) => b.key === branch) || null;
      const selectedDayObj = dayIndex >= 0 ? daysList[dayIndex] : null;
      const packageAmount = selectedPackage?.amount || 0;
      const bookingSubject = selectedBranchObj
        ? `Health Score 100 Booking - ${selectedBranchObj.name}`
        : 'Health Score 100 Booking - Pending Payment';

      const visitorId =
        typeof window !== 'undefined'
          ? (window.fgTracker && window.fgTracker.visitorId) ||
            (window.localStorage && (() => { try { return localStorage.getItem('fg_vid'); } catch { return null; } })()) ||
            null
          : null;

      const summaryLines = [
        '=== HEALTH SCORE 100 PENDING BOOKING ===',
        ...(pendingBookingRef ? [`Booking ID: ${pendingBookingRef}`] : []),
        `Name: ${String(form.name || '').trim()}`,
        `Mobile: ${form.phone}`,
        `Email: ${String(form.email || '').trim()}`,
        '',
        '--- PEOPLE INCLUDED ---',
        formatParticipantSummary(participants),
        '',
        '--- PACKAGE & STATUS ---',
        `Package: ${packagePeople} ${packagePeople === 1 ? 'Person' : 'People'}`,
        `Amount: ₹${packageAmount}`,
        'Payment Status: Payment Pending',
      ];
      if (selectedBranchObj) summaryLines.push(`Branch: ${selectedBranchObj.name}`);
      if (selectedDayObj) summaryLines.push(`Date: ${selectedDayObj.label}`);
      if (slot) summaryLines.push(`Slot: ${slot}`);

      try {
        const res = await fetch(`${CONFIG.API_URL}/public/v1/contact-inquiry`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...(pendingInquiryIdRef.current ? { inquiryId: pendingInquiryIdRef.current } : {}),
            name: String(form.name || '').trim(),
            email: String(form.email || '').trim(),
            mobile: form.phone,
            subject: bookingSubject,
            source: 'https://fitnesswithgomzi.com/health-score',
            message: summaryLines.join('\n'),
            details: {
              ...(pendingBookingRef ? { bookingId: pendingBookingRef } : {}),
              bookingType: 'health-score',
              paymentStatus: 'pending',
              bookingStage,
              packagePeople,
              packageLabel: selectedPackage?.label || `${packagePeople} ${packagePeople === 1 ? 'Person' : 'People'}`,
              packageAmount,
              amount: packageAmount,
              participants,
              ...(selectedBranchObj ? { branch: selectedBranchObj.name, branchKey: selectedBranchObj.key } : {}),
              ...(selectedDayObj ? { date: selectedDayObj.iso, dateLabel: selectedDayObj.label } : {}),
              ...(slot ? { slot } : {}),
              ...(razorpayOrderId ? { razorpayOrderId } : {}),
              ...(visitorId ? { visitor_id: visitorId } : {}),
            },
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json?.data?.inquiryId) {
          pendingInquiryIdRef.current = String(json.data.inquiryId);
        }
        return {
          ok: res.ok,
          status: res.status,
          message: json?.message || '',
          inquiryId: json?.data?.inquiryId || pendingInquiryIdRef.current || null,
        };
      } catch (err) {
        console.warn('Pending lead capture error:', err);
        return { ok: false, status: 0, message: '' };
      }
    };

    const chained = Promise.resolve(pendingLeadPromiseRef.current)
      .catch(() => null)
      .then(() => run());
    pendingLeadPromiseRef.current = chained;
    return chained;
  };

  const startPayment = async () => {
    const participantError = validateBookingParticipants(participantDrafts, packagePeople);
    if (participantError) {
      setErrorMessage(participantError);
      setStep(1);
      return;
    }
    setSending(true);
    setErrorMessage('');
    try {
      const orderRes = await fetch(`${CONFIG.API_URL}/public/v1/health-score-booking/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ people: packagePeople })
      });
      const orderJson = await orderRes.json().catch(() => ({}));
      const order = orderJson?.data;
      if (!orderRes.ok || !order?.razorpay?.order_id) throw new Error(orderJson?.message || 'Could not start payment.');
      if (!/^FG-HFC\d{4,}$/.test(order.booking_ref || '')) throw new Error('Could not create your booking reference. Please try again.');

      const pendingSync = await capturePendingLead({
        bookingStage: 'payment_initiated',
        pendingBookingRef: order.booking_ref,
        razorpayOrderId: order.razorpay.order_id,
      });
      if (pendingSync && pendingSync.status === 400 && pendingSync.message) {
        if (branch && dayIndex >= 0 && daysList[dayIndex]?.iso) {
          fetchSlotAvailability(branch, daysList[dayIndex].iso);
        }
        setSlot('');
        throw new Error(pendingSync.message);
      }

      await new Promise((resolve, reject) => {
        const openCheckout = () => {
          if (!window.Razorpay) return reject(new Error('Payment checkout could not load. Please try again.'));
          const checkout = new window.Razorpay({
            key: order.razorpay.key,
            amount: order.razorpay.amount,
            currency: order.razorpay.currency || 'INR',
            name: 'Fitness with Gomzi',
            description: `Health Score 100 check - ${packagePeople} ${packagePeople === 1 ? 'person' : 'people'}`,
            order_id: order.razorpay.order_id,
            prefill: { name: form.name, email: form.email, contact: form.phone },
            theme: { color: '#99C229' },
            handler: async (result) => {
              try {
                const verifyRes = await fetch(`${CONFIG.API_URL}/public/v1/health-score-booking/verify-payment`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(result)
                });
                const verifyJson = await verifyRes.json().catch(() => ({}));
                if (!verifyRes.ok || !verifyJson?.data?.paid) throw new Error(verifyJson?.message || 'Payment verification failed.');
                setPayment({ ...result, booking_ref: order.booking_ref, amount: order.amount, people: packagePeople });
                await handleSubmitBooking({ ...result, booking_ref: order.booking_ref, amount: order.amount, people: packagePeople });
                resolve();
              } catch (error) { reject(error); }
            },
            modal: { ondismiss: () => reject(new Error('Payment was cancelled.')) }
          });
          checkout.open();
        };
        if (window.Razorpay) openCheckout();
        else {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = openCheckout;
          script.onerror = () => reject(new Error('Payment checkout could not load.'));
          document.body.appendChild(script);
        }
      });
    } catch (error) {
      setSending(false);
      setErrorMessage(error.message || 'Payment could not be completed.');
    }
  };

  const handleSubmitBooking = async (paymentResult) => {
    const generatedId = paymentResult.booking_ref;
    setBookingId(generatedId);

    const selectedBranchObj = BRANCHES.find((b) => b.key === branch) || BRANCHES[0];
    const selectedDayObj = daysList[dayIndex] || daysList[0];

    const bookingSubject = `Health Score 100 Paid Check - ${selectedBranchObj.name}`;

    const visitorId =
      typeof window !== 'undefined'
        ? (window.fgTracker && window.fgTracker.visitorId) ||
          (window.localStorage && (() => { try { return localStorage.getItem('fg_vid'); } catch { return null; } })()) ||
          null
        : null;

    const bookingData = {
      bookingId: generatedId,
      submittedAt: new Date().toISOString(),
      name: form.name.trim(),
      phone: form.phone,
      email: form.email.trim(),
      participants,
      branch: selectedBranchObj.name,
      branchKey: selectedBranchObj.key,
      branchAddress: selectedBranchObj.addr,
      date: selectedDayObj.iso,
      dateLabel: selectedDayObj.label,
      slot,
      packagePeople,
      bookingType: 'health-score',
      paymentStatus: 'paid',
      bookingStage: 'confirmed',
      packageLabel: selectedPackage.label,
      packageAmount: selectedPackage.amount,
      amount: selectedPackage.amount,
      payment: paymentResult || payment || null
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

    // Step B: Human-readable transcript message
    const formattedSummaryText = [
      '=== HEALTH SCORE 100 PAID CHECK BOOKING ===',
      `Booking ID: ${generatedId}`,
      `Name: ${form.name.trim()}`,
      `Mobile: ${form.phone}`,
      `Email: ${bookingData.email}`,
      '',
      '--- PEOPLE INCLUDED ---',
      formatParticipantSummary(bookingData.participants),
      '',
      '--- APPOINTMENT DETAILS ---',
      `Branch: ${selectedBranchObj.name}`,
      `Address: ${selectedBranchObj.addr}`,
      `Date: ${selectedDayObj.label}`,
      `Slot: ${slot} (45 Minutes)`
      ,`Package: ${packagePeople} ${packagePeople === 1 ? 'Person' : 'People'}`,
      `Amount Paid: ₹${bookingData.packageAmount}`,
      `Payment ID: ${paymentResult?.razorpay_payment_id || payment?.razorpay_payment_id || 'Verified'}`
    ].join('\n');

    // Step C: Structured details payload (visitor_id joins the booking to the tracker's own lead)
    const structuredDetails = {
      ...bookingData,
      uploadedFileUrl: uploadedFileUrl || null,
      ...(visitorId ? { visitor_id: visitorId } : {})
    };

    // Step D: Submit to fg-api contact-inquiry (updating existing pending lead in-place when available)
    if (pendingLeadPromiseRef.current) {
      await Promise.resolve(pendingLeadPromiseRef.current).catch(() => null);
    }
    try {
      const inquiryPayload = {
        ...(pendingInquiryIdRef.current ? { inquiryId: pendingInquiryIdRef.current } : {}),
        name: form.name.trim(),
        email: bookingData.email,
        mobile: form.phone,
        subject: bookingSubject,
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

    setStep(3);
    const bookEl = document.getElementById('book');
    if (bookEl) {
      bookEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Download the receipt for the verified payment after booking is complete.
    setTimeout(() => {
      try {
        downloadPaymentReceiptPDF(bookingData);
      } catch (pdfErr) {
        console.warn('Automatic payment receipt download failed:', pdfErr);
      }
    }, 350);
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>Choose your package</h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
                Select Single, Couple, Trio or Family, then enter each person’s details.
              </span>
            </div>

            <div className="q" style={{ marginTop: '4px' }}>
              <span>Choose your package *</span>
              <div className="pkg-grid" role="group" aria-label="Choose your package">
                {(() => {
                  const basePerPerson = HEALTH_SCORE_PACKAGES.find((p) => p.people === 1)?.amount || 0;
                  return HEALTH_SCORE_PACKAGES.map((item) => {
                    const isSelected = item.people === 4 ? packagePeople >= 4 : packagePeople === item.people;
                    const displayItem = item.people === 4 && packagePeople >= 4 ? selectedPackage : item;
                    const savings =
                      basePerPerson > 0 && displayItem.people > 1
                        ? basePerPerson * displayItem.people - displayItem.amount
                        : 0;

                    return (
                      <button
                        type="button"
                        key={item.people}
                        className={`pkg-card${item.popular ? ' is-popular' : ''}`}
                        aria-pressed={isSelected}
                        disabled={sending}
                        onClick={() => {
                          setPackagePeople(item.people === 4 ? (packagePeople >= 4 ? packagePeople : 4) : item.people);
                          setErrorMessage('');
                          setShowStep1Errors(false);
                        }}
                      >
                        {item.popular && <span className="pkg-badge">Most popular</span>}
                        <div className="pkg-head">
                          <div className="pkg-label">
                            <span>{displayItem.label}</span>
                            {displayItem.description && <span className="pkg-desc">{displayItem.description}</span>}
                          </div>
                          <span className="pkg-radio" aria-hidden="true">
                            {isSelected && (
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 6 9 17l-5-5" />
                              </svg>
                            )}
                          </span>
                        </div>
                        <div className="pkg-price-row">
                          <span className="pkg-price">₹{displayItem.amount.toLocaleString('en-IN')}</span>
                          <span className={`pkg-meta${savings > 0 ? ' is-savings' : ''}`}>
                            {item.people === 4 && packagePeople > 4
                              ? `+₹${EXTRA_FAMILY_PERSON_AMOUNT}/extra person`
                              : item.people === 4
                                ? `Save ₹${savings.toLocaleString('en-IN')} · +₹${EXTRA_FAMILY_PERSON_AMOUNT}/person`
                                : savings > 0
                                  ? `Save ₹${savings.toLocaleString('en-IN')}`
                                  : 'Standard rate'}
                          </span>
                        </div>
                      </button>
                    );
                  });
                })()}
              </div>
              <small style={{ color: 'var(--muted)' }}>Payment is required to confirm your appointment.</small>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '21px' }}>
                Details for {packagePeople} {packagePeople === 1 ? 'person' : 'people'}
              </h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
                Person 1 is the main contact for booking and payment confirmations.
              </span>
            </div>
            <BookingParticipants
              participants={Array.from({ length: packagePeople }, (_, idx) => participantDrafts[idx] || createEmptyParticipant())}
              onChange={handleParticipantChange}
              onRemovePerson={handleRemoveFamilyMember}
              disabled={sending}
              fieldErrors={step1FieldErrors}
            />
            {packagePeople >= 4 && (
              <div className="booking-add-member-bar">
                <div className="booking-add-member-info">
                  <strong>Need to add another family member?</strong>
                  <span>
                    Add person {packagePeople < MAX_HEALTH_SCORE_PEOPLE ? packagePeople + 1 : MAX_HEALTH_SCORE_PEOPLE} for ₹{EXTRA_FAMILY_PERSON_AMOUNT} per person (up to {MAX_HEALTH_SCORE_PEOPLE} people total).
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={sending || packagePeople >= MAX_HEALTH_SCORE_PEOPLE}
                  onClick={handleAddFamilyMember}
                >
                  {packagePeople >= MAX_HEALTH_SCORE_PEOPLE
                    ? `Max ${MAX_HEALTH_SCORE_PEOPLE} people reached`
                    : `+ Add family member (+₹${EXTRA_FAMILY_PERSON_AMOUNT})`}
                </button>
              </div>
            )}
          </>
        );

      case 2: {
        const selectedDay = daysList[dayIndex];
        const cacheKey = selectedDay ? `${branch}|${selectedDay.iso}` : '';
        const counts = bookedCounts[cacheKey];

        return (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 style={{ margin: 0, fontSize: '24px' }}>Choose your day, time &amp; slot</h3>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
                Morning slots only, because the blood test needs fasting. Each visit takes 45 minutes.
              </span>
            </div>

            <div className="booking-party-summary">
              <b>{selectedPackage.label} Health Check · {packagePeople} {packagePeople === 1 ? 'person' : 'people'}</b>
              <p>Everyone in this package will attend the same branch, day and time slot.</p>
            </div>
            <BookingParticipantSummary participants={participants} />

            <div className="q">
              <span>Choose your nearest branch *</span>
              <div className="chips">
                {BRANCHES.map((b) => (
                  <button
                    type="button"
                    key={b.key}
                    className="chip"
                    aria-pressed={branch === b.key}
                    disabled={sending}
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
                    disabled={sending}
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
                    Available Morning Time Slots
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
                    const capacity = CONFIG.SLOT_CAPACITY;
                    const seatsLeft = Math.max(0, capacity - booked);
                    const isFull = booked >= capacity;
                    const isUnavailable = !hasPackageCapacity(booked, capacity, packagePeople);

                    return (
                      <button
                        type="button"
                        key={t}
                        className={`slot ${isUnavailable ? 'slot-full' : ''}`}
                        disabled={isUnavailable || sending || slotsLoading}
                        aria-pressed={slot === t}
                        onClick={() => setSlot(t)}
                      >
                        <b>{t}</b>
                        <small className="slot-availability-text">
                          {isFull
                            ? 'Full'
                            : isUnavailable
                            ? `Not enough places for ${packagePeople} people`
                            : seatsLeft <= 3
                            ? `Only ${seatsLeft} left`
                            : 'Available'}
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

  if (step === 3) {
    const selectedBranchObj = BRANCHES.find((b) => b.key === branch) || BRANCHES[0];
    const selectedDayObj = daysList[dayIndex] || daysList[0];
    const firstName = form.name.trim().split(' ')[0] || 'there';

    const waShareText = encodeURIComponent(
      `I just booked my Health Score 100 check with Fitness with Gomzi. Booking ID: ${bookingId}, ${selectedDayObj?.label} at ${slot}, ${selectedBranchObj.name}.`
    );

    const mapSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `Fitness with Gomzi ${selectedBranchObj.name} ${selectedBranchObj.addr}`
    )}`;

    return (
      <div className="book">
        <div className="book-side">
          <span className="eyebrow">
            BOOKING CONFIRMED
          </span>
          <h2 style={{ margin: 0, fontSize: '34px', lineHeight: 1.15, color: 'var(--ink)' }}>You’re all set!</h2>
          <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.6, color: 'var(--text2)' }}>
            We look forward to seeing you at your scheduled check. Keep your WhatsApp handy for slot confirmation and prep instructions.
          </p>

          <div
            style={{
              marginTop: 'auto',
              padding: '20px',
              borderRadius: '16px',
              background: '#FFFFFF',
              border: '1px solid rgba(153, 194, 41, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--deep)', letterSpacing: '.06em', textTransform: 'uppercase' }}>
                NEED TO RESCHEDULE?
              </span>
            </div>
            <span style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--text2)' }}>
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
                color: 'var(--ink)',
                background: 'var(--bg-tint)',
                border: '1px solid rgba(153, 194, 41, 0.5)',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                marginTop: '4px',
                width: 'fit-content'
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--deep)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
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
                  stroke="#4E680A"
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
                  Your payment receipt will be sent to your email and WhatsApp. Join our WhatsApp community for further updates and important instructions.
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
                  background: 'linear-gradient(135deg, #F2F7E2 0%, #E5F0C5 100%)',
                  borderBottom: '1px solid #D5E3B3',
                  color: 'var(--ink)',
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
                      background: '#FFFFFF',
                      border: '1px solid rgba(153, 194, 41, 0.45)',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: 'var(--deep)',
                      letterSpacing: '.06em',
                      textTransform: 'uppercase'
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: 'var(--deep)'
                      }}
                    />
                    Confirmed Booking
                  </span>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', letterSpacing: '.1em', color: 'var(--text2)', fontWeight: 700 }}>
                    BOOKING ID:
                  </span>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: '#FFFFFF',
                      border: '1px solid rgba(153, 194, 41, 0.45)',
                      padding: '4px 10px',
                      borderRadius: '8px'
                    }}
                  >
                    <span className="disp" style={{ fontSize: '16px', fontWeight: 800, color: 'var(--deep)', letterSpacing: '0.04em' }}>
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
                        color: copied ? 'var(--deep)' : 'var(--muted)',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title="Copy Booking ID"
                    >
                      {copied ? (
                        <span style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--deep)' }}>Copied!</span>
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

            <BookingParticipantSummary participants={submittedData?.participants || participants} />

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
                onClick={() => submittedData && downloadPaymentReceiptPDF(submittedData)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 700,
                  boxShadow: '0 8px 24px -4px rgba(153, 194, 41, 0.45)'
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
                <span>Download Payment Receipt (PDF)</span>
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

  const completionPct = Math.round((step / STEP_NAMES.length) * 100);

  return (
    <section id="book" className="sec-light">
      <div className="wrap">
      <div className="book">
        <div className="book-side">
          <span className="eyebrow">
            CONFIRM YOUR APPOINTMENT
          </span>
          <h2 style={{ margin: 0, fontSize: '32px', lineHeight: 1.15, color: 'var(--ink)' }}>Book your blood test &amp; health check.</h2>
          <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.6, color: 'var(--text2)' }}>
            Choose your package, enter each person’s details, then select your branch and time.
            Pay to confirm your blood test and health check appointment.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '6px' }}>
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
              background: '#FFFFFF',
              border: '1px solid rgba(153, 194, 41, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}
          >
            <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--deep)' }}>
              BEFORE YOU COME
            </span>
            <span style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--text2)' }}>
              Fast for 10–12 hours (water is fine), wear sportswear and shoes, and bring any old reports and your medicine list.
            </span>
          </div>
        </div>

        <div className="book-main" aria-live="polite">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--muted)' }}>
              <span>
                Step {step} of {STEP_NAMES.length} · {STEP_NAMES[step - 1]}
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

          <div className="navrow">
            {step > 1 ? (
              <button type="button" className="btn btn-ghost" onClick={handleBack} disabled={sending}>
                Back
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              className="btn btn-primary"
              style={{ minWidth: '180px' }}
              disabled={sending || (step === 2 && slotsLoading)}
              onClick={handleNext}
            >
              {sending ? (step === 2 ? 'Opening payment…' : 'Booking…') : step === 2 ? `Pay ₹${selectedPackage.amount.toLocaleString('en-IN')} & confirm` : 'Continue'}
            </button>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
