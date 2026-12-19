import React, { useState } from 'react';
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
  const [failedSrcs, setFailedSrcs] = useState({});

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
          {VISIT_PHOTOS.map((photo) => (
            <figure className="visit-gallery-item" key={photo.src}>
              <div className="visit-gallery-frame">
                {failedSrcs[photo.src] ? (
                  <span className="visit-gallery-fallback">
                    Photo unavailable right now.
                  </span>
                ) : (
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
                )}
              </div>

              <figcaption className="visit-gallery-caption">
                <h3>{photo.title}</h3>
                <p>{photo.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
