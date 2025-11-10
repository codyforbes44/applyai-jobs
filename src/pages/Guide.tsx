import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import PlatformGuide from "@/components/help/PlatformGuide";
import { FloatingVoiceCTA } from "@/components/voice/FloatingVoiceCTA";

const Guide = () => {
  return (
    <Layout>
      <SEO 
        title="Platform Guide - Apply AI" 
        description="Learn how Apply AI's voice-powered platform revolutionizes hiring across all industries and roles."
      />
      <PlatformGuide />
      <FloatingVoiceCTA alwaysVisible position="bottom-right" />
    </Layout>
  );
};

export default Guide;