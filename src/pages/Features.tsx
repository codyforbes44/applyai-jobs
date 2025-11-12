import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import FeaturesHero from "@/components/features/FeaturesHero";
import AIFeatures from "@/components/features/AIFeatures";
import InterviewFeatures from "@/components/features/InterviewFeatures";
import MatchingFeatures from "@/components/features/MatchingFeatures";
import SecurityFeatures from "@/components/features/SecurityFeatures";
import IntegrationFeatures from "@/components/features/IntegrationFeatures";
import FeaturesCTA from "@/components/features/FeaturesCTA";

const Features = () => {
  return (
    <Layout>
      <SEO 
        title="Security Features - MFA, Background Checks & KBA | Apply AI" 
        description="Explore our 7-step security protocol: MFA verification, ID checks, background screening, knowledge-based authentication, and anti-deepfake technology."
        ogImage="/og-image-apply-ai-v3-security.png"
        structuredData={{
          '@type': 'WebPage',
          name: 'Platform Security Features',
          description: '7-step security protocol with MFA, background checks, and fraud protection'
        }}
      />
      
      <div className="min-h-screen">
        <FeaturesHero />
        <AIFeatures />
        <InterviewFeatures />
        <MatchingFeatures />
        <SecurityFeatures />
        <IntegrationFeatures />
        <FeaturesCTA />
      </div>
    </Layout>
  );
};

export default Features;
