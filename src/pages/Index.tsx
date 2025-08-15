import Layout from "@/components/Layout";
import { ResponsiveHomePage } from "@/components/home/ResponsiveHomePage";
import { SEO } from "@/components/SEO";

const Index = () => {
  return (
    <Layout>
      <SEO 
        title="AI Apply - AI-Powered Interviews" 
        description="Revolutionizing hiring with AI-powered interviews and job matching." 
        structuredData={{
          '@type': 'Organization',
          name: 'AI Apply',
          url: typeof window !== 'undefined' ? window.location.origin : 'https://ai-apply.example',
          logo: '/ai-recruit-logo-square.png'
        }}
      />
      <ResponsiveHomePage />
    </Layout>
  );
};

export default Index;
