import React, { useEffect, useRef, useState } from 'react';
import { CONFIG, STATIONS } from '../data/constants';
import { useReveal } from '../hooks/useReveal';

const STEPS = [
  {
    num: '01',
    title: 'Choose a package or ask us',
    desc: 'Compare packages online, or call our team for help choosing your health check.'
  },
  {
    num: '02',
    title: 'Pick your branch, day & slot',
    desc: 'Choose your Surat branch and morning slot, then pay to confirm. Get preparation steps on WhatsApp.'
  },
  {
    num: '03',
    title: 'Visit for 45 minutes',
    desc: 'Go through each station with our team and leave with your Fitness Card. Your full report follows in 24–48 hours.'
  }
];

export default function HowItWorks() {
  const [ref, visible] = useReveal();
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const videoSrc = CONFIG.VIDEO_URL || '/videos/motion-for-web-small.mp4';
  const isYoutube =
    Boolean(CONFIG.VIDEO_URL) &&
    (CONFIG.VIDEO_URL.includes('youtube.com') || CONFIG.VIDEO_URL.includes('youtu.be'));

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  };

  return (
    <section id="how" className="sec-soft">
      <div
        ref={ref}
        className={`wrap reveal${visible ? ' is-in' : ''}`}
        style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}
      >
        <div className="sec-head">
          <span className="eyebrow">HOW IT WORKS</span>
          <h2>Three simple steps. 45 minutes inside.</h2>
        </div>

        {/* Clean 3-column editorial step headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
          {STEPS.map((step) => (
            <div
              key={step.num}
              style={{
                borderTop: '2px solid var(--deep)',
                paddingTop: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <span className="disp" style={{ fontSize: '13px', fontWeight: 800, color: 'var(--deep)', letterSpacing: '0.08em' }}>
                STEP {step.num}
              </span>
              <h3 style={{ margin: 0, fontSize: '20px', color: 'var(--ink)' }}>{step.title}</h3>
              <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.6, color: 'var(--muted)' }}>{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Dedicated 9:16 Video Showcase + Station Timeline Rail */}
        <div className="video-layout">
          <div className="video-player-card">
            <div className="video-stage">
              {isMobile && !isYoutube ? (
                <img
                  src="/images/motion-for-web-poster.jpg"
                  alt="45-minute Health Score 100 walkthrough preview"
                  width="720"
                  height="1280"
                  loading="lazy"
                  decoding="async"
                  style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }}
                />
              ) : isYoutube ? (
                <iframe
                  src={videoSrc}
                  title="45-Minute Health Score Walkthrough"
                  style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    src={videoSrc}
                    poster="/images/motion-for-web-poster.jpg"
                    aria-label="Health Score 100 overview video"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onClick={togglePlay}
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'block',
                      objectFit: 'cover',
                      cursor: 'pointer'
                    }}
                  />

                  {!playing && (
                    <button
                      type="button"
                      className="video-center-play"
                      aria-label="Play walkthrough video"
                      onClick={togglePlay}
                    >
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '3px' }}>
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="timeline-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '19px', color: 'var(--ink)' }}>Your 45 minutes, station by station</h3>
              <span className="mini-tag" style={{ background: 'var(--bg-tint)', color: 'var(--deep)', borderColor: 'rgba(153, 194, 41, 0.4)' }}>
                Fasting first
              </span>
            </div>

            <div className="timeline-list">
              {STATIONS.map((st, index) => {
                return (
                  <div
                    className="timeline-row"
                    key={index}
                  >
                    <span className="timeline-time">{st.time}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <b style={{ fontSize: '14.5px', color: 'var(--ink)' }}>{st.name}</b>
                      <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{st.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
