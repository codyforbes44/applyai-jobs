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
        title="Features - AI Apply" 
        description="Discover AI-powered interviews, intelligent job matching, real-time feedback, and enterprise-grade security. Transform your hiring and job search experience with AI Apply."
        structuredData={{
          '@type': 'WebPage',
          name: 'Platform Features',
          description: 'Comprehensive overview of AI Apply features and capabilities'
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
