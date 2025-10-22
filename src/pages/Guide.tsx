import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import PlatformGuide from "@/components/help/PlatformGuide";
import { VoiceJobSearchWidget } from "@/components/voice/VoiceJobSearchWidget";

const Guide = () => {
  return (
    <Layout>
      <SEO 
        title="Platform Guide - Apply AI" 
        description="Learn how Apply AI's voice-powered platform revolutionizes hiring across all industries and roles."
      />
      <PlatformGuide />
      <VoiceJobSearchWidget />
    </Layout>
  );
};

export default Guide;