import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useIsMobile } from "@/hooks/use-mobile";
import EmployerHeroSection from "./EmployerHeroSection";
import EmployerBenefitsSection from "./EmployerBenefitsSection";
import EmployerFeaturesSection from "./EmployerFeaturesSection";
import EmployerProofSection from "./EmployerProofSection";
import EmployerLeadSection from "./EmployerLeadSection";
import { ContactChatbot } from "./ContactChatbot";
import { MobileEmployerHeroSection } from "./MobileEmployerHeroSection";
import { MobileEmployerBenefitsSection } from "./MobileEmployerBenefitsSection";
import { MobileEmployerFeaturesSection } from "./MobileEmployerFeaturesSection";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { SEO } from "@/components/SEO";
import { OpenAIEmployerModal } from "./OpenAIEmployerModal";

export default function EmployerPartnershipPage() {
  const [showChatbot, setShowChatbot] = useState(false);
  const [showOpenAIModal, setShowOpenAIModal] = useState(false);
  const isMobile = useIsMobile();

  // Auto-open OpenAI modal on page load
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowOpenAIModal(true);
    }, 1000); // Delay 1 second for better UX

    return () => clearTimeout(timer);
  }, []);

  return (
    <Layout>
      <SEO title="For Employers - AI Apply" description="Partner with AI Apply to accelerate hiring with AI-powered screening." />
      <div className="min-h-screen">
        {isMobile ? (
          <>
            <MobileEmployerHeroSection onStartChat={() => setShowChatbot(true)} />
            <MobileEmployerBenefitsSection />
            <MobileEmployerFeaturesSection onStartChat={() => setShowChatbot(true)} />
          </>
        ) : (
          <>
            <EmployerHeroSection onStartChat={() => setShowChatbot(true)} />
            <EmployerBenefitsSection />
            <EmployerFeaturesSection onStartChat={() => setShowChatbot(true)} />
          </>
        )}

        <EmployerProofSection />
        <EmployerLeadSection />

        {/* Chatbot Modal */}
        {showChatbot && (
          <ContactChatbot onClose={() => setShowChatbot(false)} />
        )}

        {/* OpenAI Modal */}
        <OpenAIEmployerModal 
          isOpen={showOpenAIModal} 
          onClose={() => setShowOpenAIModal(false)} 
        />
        
        <VoiceSearchWidget position="bottom-right" />
      </div>
    </Layout>
  );
}