import { useState } from "react";
import Layout from "@/components/Layout";
import { useIsMobile } from "@/hooks/use-mobile";
import { ResponsiveContainer } from "@/components/ui/responsive";
import { ResponsiveNavigation } from "@/components/ui/mobile-components";
import ResponsiveHeroSection from "./ResponsiveHeroSection";
import ResponsiveBenefitsSection from "./ResponsiveBenefitsSection";
import ResponsiveFeaturesSection from "./ResponsiveFeaturesSection";
import ResponsiveProofSection from "./ResponsiveProofSection";
import ResponsiveLeadSection from "./ResponsiveLeadSection";
import { ContactChatbot } from "./ContactChatbot";
import { MobileEmployerHeroSection } from "./MobileEmployerHeroSection";
import { MobileEmployerBenefitsSection } from "./MobileEmployerBenefitsSection";
import { MobileEmployerFeaturesSection } from "./MobileEmployerFeaturesSection";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { SEO } from "@/components/SEO";

export default function ResponsiveEmployerPartnershipPage() {
  const [showChatbot, setShowChatbot] = useState(false);
  const isMobile = useIsMobile();

  return (
    <Layout>
      <SEO title="For Employers - AI Apply" description="Partner with AI Apply to accelerate hiring with AI-powered screening." />
      <div className="min-h-screen">
        {/* Use responsive components for better device coverage */}
        <ResponsiveHeroSection onStartChat={() => setShowChatbot(true)} />
        <ResponsiveBenefitsSection />
        <ResponsiveFeaturesSection onStartChat={() => setShowChatbot(true)} />
        <ResponsiveProofSection />
        <ResponsiveLeadSection />

        {/* Chatbot Modal */}
        {showChatbot && (
          <ContactChatbot onClose={() => setShowChatbot(false)} />
        )}
        
        {/* Voice Widget with responsive positioning */}
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 z-50">
          <VoiceSearchWidget position="bottom-right" />
        </div>
      </div>
    </Layout>
  );
}