import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import StatsStrip from './components/StatsStrip';
import WhatsIncluded from './components/WhatsIncluded';
import HowItWorks from './components/HowItWorks';
import ReportCardBreakdown from './components/ReportCardBreakdown';
import WhoIsItFor from './components/WhoIsItFor';
import BookingWizard from './components/BookingWizard';
import Branches from './components/Branches';
import FAQ from './components/FAQ';
import BottomCTA from './components/BottomCTA';
import Footer from './components/Footer';
import CookiePolicy from './components/CookiePolicy';
import CookieConsent from './components/CookieConsent';
import WhatsAppFloat from './components/WhatsAppFloat';

export default function App() {
  return (
    <div className="app-container">
      <Header />
      <main id="content">
        <Hero />
        <StatsStrip />
        <WhatsIncluded />
        <HowItWorks />
        <ReportCardBreakdown />
        <WhoIsItFor />
        <BookingWizard />
        <Branches />
        <FAQ />
        <BottomCTA />
      </main>
      <CookiePolicy />
      <Footer />
      <WhatsAppFloat />
      <CookieConsent />
    </div>
  );
}
