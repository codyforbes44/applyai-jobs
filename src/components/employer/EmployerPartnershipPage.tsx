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

export default function EmployerPartnershipPage() {
  const {
    showChatbot,
    handleStartChat,
    handleCloseChatbot,
  } = useEmployerChat();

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
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-7xl space-y-12">
            <ImplementationTimeline />
            <ATSIntegrationList />
            <SupportSLACard />
          </div>
        </section>
        
        {/* Success Metrics */}
        <section className="py-20 px-4 bg-muted/30">
          <div className="container mx-auto max-w-7xl">
            <SuccessMetrics />
          </div>
        </section>
        
        {/* ROI Calculator */}
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-7xl">
            <ROICalculator />
          </div>
        </section>
        
        {/* Enterprise Security Section */}
        <section className="py-20 px-4 bg-muted/30">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
                Enterprise-Grade Security for Your Data
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                We take data protection seriously. Our platform meets the highest security and compliance standards.
              </p>
            </div>

            <SecurityBadges variant="detailed" className="mb-12" />

            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <Card className="border-border">
                <CardHeader>
                  <Shield className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Secure Candidate Data</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  All candidate information is encrypted end-to-end with 256-bit AES encryption. 
                  Access controls ensure only authorized personnel can view sensitive data.
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <Lock className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Compliance Ready</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  SOC 2 Type II monitoring, GDPR and CCPA compliance built-in. 
                  We help you maintain regulatory compliance throughout the hiring process.
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <TrendingUp className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Data Ownership</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  Your candidate data remains yours. We never train AI models on your proprietary information 
                  or share data with third parties.
                </CardContent>
              </Card>
            </div>
          </div>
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