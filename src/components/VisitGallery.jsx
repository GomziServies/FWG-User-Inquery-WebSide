import React, { useEffect, useRef, useState } from 'react';
import { useReveal } from '../hooks/useReveal';
import './VisitGallery.css';

// Ordered chronologically to match the on-site branch assessment flow in STATIONS.
const VISIT_PHOTOS = [
  {
    src: '/images/visit-blood-sample.webp',
    width: 935,
    height: 1024,
    position: 'center 22%',
    title: 'Blood sample collection',
    description: 'Fasting blood draw taken at the clinic desk before your light snack.',
    alt: 'Clinician collecting a fasting blood sample from a client’s arm at a branch desk'
  },
  {
    src: '/images/visit-height-measurement.webp',
    width: 1024,
    height: 1024,
    position: 'center 15%',
    title: 'Height and baseline check',
    description: 'Standing height measured against the wall chart to calibrate your report.',
    alt: 'Trainer measuring a client’s standing height against a wall stadiometer'
  },
  {
    src: '/images/visit-body-composition-scan.webp',
    width: 1024,
    height: 1024,
    position: 'center 50%',
    title: 'Body composition scan',
    description: 'Bioelectrical scan tracking fat, muscle mass and visceral fat with your trainer.',
    alt: 'Client standing on a body composition scale holding hand electrodes while a trainer supervises'
  }
];

export default function VisitGallery() {
  const [revealRef, visible] = useReveal();
  const dialogRef = useRef(null);
  const triggerRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [failedSrcs, setFailedSrcs] = useState({});

  const activePhoto = activeIndex !== null ? VISIT_PHOTOS[activeIndex] : null;

  const openLightbox = (index) => {
    setActiveIndex(index);
  };

  const closeLightbox = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
  };

  const stepPhoto = (delta) => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return (current + delta + VISIT_PHOTOS.length) % VISIT_PHOTOS.length;
    });
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeIndex !== null && !dialog.open) {
      dialog.showModal();
    }
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepPhoto(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepPhoto(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex]);

  const handleDialogClose = () => {
    const previousIndex = activeIndex;
    setActiveIndex(null);
    if (previousIndex !== null) {
      triggerRefs.current[previousIndex]?.focus();
    }
  };

  const handleBackdropClick = (event) => {
    // Only close when clicking directly on the dialog backdrop outside its content box.
    if (event.target === dialogRef.current) {
      closeLightbox();
    }
  };

  const handleImageError = (src) => {
    setFailedSrcs((prev) => ({ ...prev, [src]: true }));
  };

  return (
    <section
      id="visit"
      className="visit-gallery-section"
      aria-labelledby="visit-gallery-title"
    >
      <div
        ref={revealRef}
        className={`wrap visit-gallery-wrap reveal${visible ? ' is-in' : ''}`}
      >
        <div className="sec-head">
          <span className="eyebrow">INSIDE THE VISIT</span>
          <h2 id="visit-gallery-title">What happens when you arrive.</h2>
          <p>
            A look at our Surat branch checks in action, from your fasting blood sample to body measurements and composition scanning.
          </p>
        </div>

        <div className="visit-gallery-grid">
          {VISIT_PHOTOS.map((photo, index) => (
            <figure className="visit-gallery-item" key={photo.src}>
              <button
                ref={(el) => { triggerRefs.current[index] = el; }}
                type="button"
                className="visit-gallery-trigger"
                aria-label={`View larger photo: ${photo.title}`}
                onClick={() => openLightbox(index)}
                disabled={Boolean(failedSrcs[photo.src])}
              >
                {failedSrcs[photo.src] ? (
                  <span className="visit-gallery-fallback">
                    Photo unavailable right now.
                  </span>
                ) : (
                  <>
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      decoding="async"
                      className="visit-gallery-img"
                      style={{ objectPosition: photo.position }}
                      onError={() => handleImageError(photo.src)}
                    />
                    <span className="visit-gallery-expand" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 3h6v6" />
                        <path d="M9 21H3v-6" />
                        <path d="m21 3-7 7" />
                        <path d="m3 21 7-7" />
                      </svg>
                    </span>
                  </>
                )}
              </button>

              <figcaption className="visit-gallery-caption">
                <h3>{photo.title}</h3>
                <p>{photo.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="visit-lightbox"
        aria-labelledby="visit-lightbox-title"
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
      >
        {activePhoto && (
          <div className="visit-lightbox-body">
            <div className="visit-lightbox-stage">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                width={activePhoto.width}
                height={activePhoto.height}
                className="visit-lightbox-img"
              />
              <button
                type="button"
                className="visit-lightbox-close"
                aria-label="Close photo viewer"
                onClick={closeLightbox}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <div className="visit-lightbox-footer">
              <div className="visit-lightbox-meta">
                <h3 id="visit-lightbox-title">{activePhoto.title}</h3>
                <p>{activePhoto.description}</p>
              </div>

              <div className="visit-lightbox-controls">
                <span className="visit-lightbox-counter" aria-live="polite">
                  {activeIndex + 1} of {VISIT_PHOTOS.length}
                </span>
                <button
                  type="button"
                  className="visit-lightbox-nav"
                  aria-label="Previous photo"
                  onClick={() => stepPhoto(-1)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="visit-lightbox-nav"
                  aria-label="Next photo"
                  onClick={() => stepPhoto(1)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
