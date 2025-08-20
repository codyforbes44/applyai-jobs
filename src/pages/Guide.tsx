import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import PlatformGuide from "@/components/help/PlatformGuide";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";

const Guide = () => {
  return (
    <Layout>
      <SEO 
        title="Platform Guide - AI Apply" 
        description="Learn how AI Apply's voice-powered platform revolutionizes hiring across all industries and roles." 
      />
      <PlatformGuide />
      <VoiceSearchWidget position="bottom-right" />
    </Layout>
  );
};

export default Guide;