import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { ContactChatbot } from "./ContactChatbot";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { useEmployerChat } from "@/hooks/useEmployerChat";
import EmployerHeroSection from "./sections/EmployerHeroSection";
import EmployerBenefitsSection from "./sections/EmployerBenefitsSection";
import EmployerProofSection from "./EmployerProofSection";

export default function EmployerPartnershipPage() {
  const {
    showChatbot,
    handleStartChat,
    handleCloseChatbot,
  } = useEmployerChat();

  return (
    <Layout>
      <SEO 
        title="For Employers - AI Apply" 
        description="Partner with AI Apply to accelerate hiring with AI-powered screening." 
      />
      
      <div className="min-h-screen">
        <EmployerHeroSection onStartChat={handleStartChat} />
        <EmployerBenefitsSection />
        <EmployerProofSection />
        
        {/* Modals */}
        {showChatbot && (
          <ContactChatbot onClose={handleCloseChatbot} />
        )}
        
        <VoiceSearchWidget position="bottom-right" />
      </div>
    </Layout>
  );
}