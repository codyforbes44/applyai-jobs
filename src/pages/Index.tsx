import Layout from "@/components/Layout";
import { HeroSection } from "@/components/home/HeroSection";
import { AICapabilitiesSection } from "@/components/home/AICapabilitiesSection";
import { IndustryStatsSection } from "@/components/home/IndustryStatsSection";
import { InterviewProcessSection } from "@/components/home/InterviewProcessSection";
import { CTASection } from "@/components/home/CTASection";

const Index = () => {
  return (
    <Layout>
      <div className="min-h-screen">
        <HeroSection />
        <AICapabilitiesSection />
        <IndustryStatsSection />
        <InterviewProcessSection />
        <CTASection />
      </div>
    </Layout>
  );
};

export default Index;
