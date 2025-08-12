import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { ContactChatbot } from "./ContactChatbot";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { useEmployerModals } from "@/hooks/useEmployerModals";
import EmployerHeroSectionResponsive from "./sections/EmployerHeroSectionResponsive";
import EmployerBenefitsSectionResponsive from "./sections/EmployerBenefitsSectionResponsive";
import EmployerProofSection from "./EmployerProofSection";
import EmployerLeadSection from "./EmployerLeadSection";

export default function RefactoredEmployerPartnershipPage() {
  const {
    showChatbot,
    handleStartChat,
    handleCloseChatbot,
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
        <EmployerProofSection />
        <EmployerLeadSection />
        
        {/* Modals */}
        {showChatbot && (
          <ContactChatbot onClose={handleCloseChatbot} />
        )}
        
        <VoiceSearchWidget position="bottom-right" />
      </div>
    </Layout>
  );
}