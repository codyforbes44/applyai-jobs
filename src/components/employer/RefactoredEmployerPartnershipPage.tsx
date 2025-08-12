import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { ContactChatbot } from "./ContactChatbot";
import { OpenAIEmployerModal } from "./OpenAIEmployerModal";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { useEmployerModals } from "@/hooks/useEmployerModals";
import EmployerHeroSectionResponsive from "./sections/EmployerHeroSectionResponsive";
import EmployerBenefitsSectionResponsive from "./sections/EmployerBenefitsSectionResponsive";
import EmployerFeaturesSectionResponsive from "./sections/EmployerFeaturesSectionResponsive";
import EmployerProofSection from "./EmployerProofSection";
import EmployerLeadSection from "./EmployerLeadSection";
import ContinueConversationButton from "./sections/ContinueConversationButton";

export default function RefactoredEmployerPartnershipPage() {
  const {
    showChatbot,
    showOpenAIModal,
    modalWasClosed,
    handleStartChat,
    handleCloseChatbot,
    handleCloseOpenAIModal,
    handleContinueConversation,
  } = useEmployerModals();

  return (
    <Layout>
      <SEO 
        title="For Employers - AI Apply" 
        description="Partner with AI Apply to accelerate hiring with AI-powered screening." 
      />
      
      <div className="min-h-screen">
        <EmployerHeroSectionResponsive onStartChat={handleStartChat} />
        <EmployerBenefitsSectionResponsive />
        <EmployerFeaturesSectionResponsive onStartChat={handleStartChat} />
        <EmployerProofSection />
        <EmployerLeadSection />
        
        <ContinueConversationButton 
          isVisible={modalWasClosed && !showOpenAIModal}
          onClick={handleContinueConversation}
        />

        {/* Modals */}
        {showChatbot && (
          <ContactChatbot onClose={handleCloseChatbot} />
        )}

        <OpenAIEmployerModal 
          isOpen={showOpenAIModal} 
          onClose={handleCloseOpenAIModal} 
        />
        
        <VoiceSearchWidget position="bottom-right" />
      </div>
    </Layout>
  );
}