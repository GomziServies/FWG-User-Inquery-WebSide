import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import HealthPackages from './components/HealthPackages';
import StatsStrip from './components/StatsStrip';
import WhatsIncluded from './components/WhatsIncluded';
import HowItWorks from './components/HowItWorks';
import VisitGallery from './components/VisitGallery';
import BookingWizard from './components/BookingWizard';
import Branches from './components/Branches';
import FAQ from './components/FAQ';
import BottomCTA from './components/BottomCTA';
import Footer from './components/Footer';
import CookieConsent from './components/CookieConsent';
import BookSlotPopup from './components/BookSlotPopup';
import WhatsAppFloat from './components/WhatsAppFloat';
import PrivacyPolicy from './components/PrivacyPolicy';
import { BRANCHES } from './data/constants';
import { createParticipantDrafts } from './utils/bookingParticipants';

const normalizePath = (pathname) => {
  const clean = String(pathname || '/').replace(/\/+$/, '');
  return clean || '/';
};

export default function App() {
  const [packagePeople, setPackagePeople] = useState(1);
  const [bookingRequestKey, setBookingRequestKey] = useState(0);
  const [participantDrafts, setParticipantDrafts] = useState(createParticipantDrafts);
  const [selectedBranchKey, setSelectedBranchKey] = useState(BRANCHES[0].key);
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );

  useEffect(() => {
    const syncPath = () => setCurrentPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  function navigateTo(target) {
    if (typeof window === 'undefined') return;
    const [pathPart, hashPart] = target.split('#');
    const nextPath = normalizePath(pathPart || '/');
    if (normalizePath(window.location.pathname) !== nextPath) {
      window.history.pushState({}, '', target);
      setCurrentPath(nextPath);
    } else if (hashPart) {
      window.history.replaceState({}, '', `${nextPath === '/' ? '' : nextPath}#${hashPart}`);
    }

    if (hashPart) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hashPart);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function selectPackage(people) {
    setPackagePeople(people);
    setBookingRequestKey((previous) => previous + 1);
  }

  function handleSelectBranchFromFooter(branchKey) {
    setSelectedBranchKey(branchKey);
    navigateTo('/#branches');
  }

  const isPrivacyPage = currentPath === '/privacy';

  useEffect(() => {
    const canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) return;
    canonical.href = new URL(isPrivacyPage ? '/privacy' : '/', canonical.href).href;
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = canonical.href;
  }, [isPrivacyPage]);

  return (
    <div className="app-container">
      <Header onNavigate={navigateTo} />
      <main id="content">
        {isPrivacyPage ? (
          <PrivacyPolicy onBackHome={() => navigateTo('/')} />
        ) : (
          <>
            <Hero />
            <WhatsIncluded />
            <StatsStrip />
            <HealthPackages onSelect={selectPackage} />
            <HowItWorks />
            <VisitGallery />
            <BookingWizard
              key={bookingRequestKey}
              packagePeople={packagePeople}
              setPackagePeople={setPackagePeople}
              participantDrafts={participantDrafts}
              setParticipantDrafts={setParticipantDrafts}
            />
            <Branches selectedKey={selectedBranchKey} onSelectKey={setSelectedBranchKey} />
            <FAQ />
            <BottomCTA />
          </>
        )}
      </main>
      <Footer onSelectBranch={handleSelectBranchFromFooter} onNavigate={navigateTo} />
      <WhatsAppFloat />
      <CookieConsent />
      <BookSlotPopup onBook={() => navigateTo('/#book')} paused={isPrivacyPage} />
    </div>
  );
}
