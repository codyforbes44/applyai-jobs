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
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";

export default function EmployerPartnershipPage() {
  const [showChatbot, setShowChatbot] = useState(false);
  const [showOpenAIModal, setShowOpenAIModal] = useState(false);
  const [modalWasClosed, setModalWasClosed] = useState(false);
  const isMobile = useIsMobile();

  // Auto-open OpenAI modal on page load
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowOpenAIModal(true);
    }, 1000); // Delay 1 second for better UX

    return () => clearTimeout(timer);
  }, []);

  const handleModalClose = () => {
    setShowOpenAIModal(false);
    setModalWasClosed(true);
  };

  const handleContinueConversation = () => {
    setShowOpenAIModal(true);
  };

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
        
        {/* Continue Conversation Button */}
        {modalWasClosed && !showOpenAIModal && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
            <div className="text-center">
              <Button 
                onClick={handleContinueConversation}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
                size="lg"
              >
                <MessageCircle className="h-5 w-5 mr-2" />
                Continue Conversation
              </Button>
            </div>
          </div>
        )}

        {/* Chatbot Modal */}
        {showChatbot && (
          <ContactChatbot onClose={() => setShowChatbot(false)} />
        )}

        {/* OpenAI Modal */}
        <OpenAIEmployerModal 
          isOpen={showOpenAIModal} 
          onClose={handleModalClose} 
        />
        
        <VoiceSearchWidget position="bottom-right" />
      </div>
    </Layout>
  );
}