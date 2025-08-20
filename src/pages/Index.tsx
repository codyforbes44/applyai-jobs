import Layout from "@/components/Layout";
import { ResponsiveHomePage } from "@/components/home/ResponsiveHomePage";
import { SEO } from "@/components/SEO";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
// Background effects removed - component doesn't exist

const Index = () => {
  return (
    <Layout>
      <SEO 
        title="AI Apply - Next-Gen AI Recruitment Platform" 
        description="Experience the future of hiring with AI-powered interviews, real-time voice interactions, and intelligent job matching. Get hired faster with our advanced AI technology." 
        structuredData={{
          '@type': 'Organization',
          name: 'AI Apply',
          url: typeof window !== 'undefined' ? window.location.origin : 'https://ai-apply.com',
          logo: '/ai-recruit-logo-square.png',
          description: 'AI-powered recruitment platform with voice interviews and intelligent matching',
          sameAs: [
            'https://linkedin.com/company/ai-apply',
            'https://twitter.com/ai_apply'
          ]
        }}
      />
      
      <ResponsiveHomePage />
      <VoiceSearchWidget position="bottom-right" />
    </Layout>
  );
};

export default Index;
