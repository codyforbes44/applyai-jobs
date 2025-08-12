import Layout from "@/components/Layout";
import { HomePage } from "@/components/home/HomePage";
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
      <HomePage />
    </Layout>
  );
};

export default Index;
