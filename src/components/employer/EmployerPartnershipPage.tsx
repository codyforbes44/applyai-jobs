import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { ContactChatbot } from "./ContactChatbot";
import { FloatingVoiceCTA } from "@/components/voice/FloatingVoiceCTA";
import { useEmployerChat } from "@/hooks/useEmployerChat";
import EmployerHeroSection from "./sections/EmployerHeroSection";
import EmployerBenefitsSection from "./sections/EmployerBenefitsSection";
import EmployerProofSection from "./EmployerProofSection";
import { SecurityBadges } from "@/components/common/SecurityBadges";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, TrendingUp } from "lucide-react";
import { ImplementationTimeline } from "./ImplementationTimeline";
import { ATSIntegrationList } from "./ATSIntegrationList";
import { SupportSLACard } from "./SupportSLACard";
import { SuccessMetrics } from "./SuccessMetrics";
import { ROICalculator } from "./ROICalculator";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export default function EmployerPartnershipPage() {
  const {
    showChatbot,
    handleStartChat,
    handleCloseChatbot,
  } = useEmployerChat();

  const securityCards = [
    {
      icon: Shield,
      title: "Secure Candidate Data",
      description: "All candidate information is encrypted end-to-end with 256-bit AES encryption. Access controls ensure only authorized personnel can view sensitive data."
    },
    {
      icon: Lock,
      title: "Compliance Ready",
      description: "SOC 2 Type II monitoring, GDPR and CCPA compliance built-in. We help you maintain regulatory compliance throughout the hiring process."
    },
    {
      icon: TrendingUp,
      title: "Data Ownership",
      description: "Your candidate data remains yours. We never train AI models on your proprietary information or share data with third parties."
    }
  ];

  return (
    <Layout>
      <SEO 
        title="For Employers - Secure Hiring with Fraud Prevention | Apply AI" 
        description="Reduce hiring fraud by 95% with our 7-step security protocol. Annual position-based pricing, 30-day hiring guarantee, and enterprise-grade compliance."
        ogImage="/og-image-apply-ai-v3-security.png"
      />
      
      <div className="min-h-screen">
        <EmployerHeroSection onStartChat={handleStartChat} />
        <EmployerBenefitsSection />
        
        {/* Implementation & Support Section */}
        <section className="py-12 sm:py-16 lg:py-20">
          <ResponsiveContainer maxWidth="xl" padding="md" className="space-y-8 sm:space-y-10 lg:space-y-12">
            <ImplementationTimeline />
            <ATSIntegrationList />
            <SupportSLACard />
          </ResponsiveContainer>
        </section>
        
        {/* Success Metrics */}
        <section className="py-12 sm:py-16 lg:py-20 bg-muted/30">
          <ResponsiveContainer maxWidth="xl" padding="md">
            <SuccessMetrics />
          </ResponsiveContainer>
        </section>
        
        {/* ROI Calculator */}
        <section className="py-12 sm:py-16 lg:py-20">
          <ResponsiveContainer maxWidth="xl" padding="md">
            <ROICalculator />
          </ResponsiveContainer>
        </section>
        
        {/* Enterprise Security Section */}
        <section className="py-12 sm:py-16 lg:py-20 bg-muted/30">
          <ResponsiveContainer maxWidth="lg" padding="md">
            <div className="text-center mb-8 sm:mb-10 lg:mb-12">
              <ResponsiveText 
                as="h2" 
                size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }} 
                weight="bold"
                className="mb-3 sm:mb-4 text-foreground"
              >
                Enterprise-Grade Security for Your Data
              </ResponsiveText>
              <ResponsiveText 
                size={{ mobile: 'base', tabletPortrait: 'lg' }}
                className="text-muted-foreground max-w-2xl mx-auto"
              >
                We take data protection seriously. Our platform meets the highest security and compliance standards.
              </ResponsiveText>
            </div>

            <SecurityBadges variant="detailed" className="mb-8 sm:mb-10 lg:mb-12" />

            <ResponsiveGrid 
              cols={{ mobile: 1, tabletLandscape: 3 }} 
              gap="md"
              className="mt-8 sm:mt-10 lg:mt-12"
            >
              {securityCards.map((card, idx) => (
                <Card key={idx} className="border-border">
                  <CardHeader className="pb-2 sm:pb-4">
                    <card.icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary mb-2" />
                    <CardTitle className="text-base sm:text-lg">{card.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm sm:text-base text-muted-foreground">
                    {card.description}
                  </CardContent>
                </Card>
              ))}
            </ResponsiveGrid>
          </ResponsiveContainer>
        </section>

        <EmployerProofSection />
        
        {/* Modals */}
        {showChatbot && (
          <ContactChatbot onClose={handleCloseChatbot} />
        )}
        
        <FloatingVoiceCTA alwaysVisible position="bottom-right" />
      </div>
    </Layout>
  );
}
