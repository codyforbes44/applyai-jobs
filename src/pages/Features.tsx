import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { featuresPageSeo } from "@/config/seo/featuresPageSeo";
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
        title={featuresPageSeo.title}
        description={featuresPageSeo.description}
        keywords={featuresPageSeo.keywords}
        ogImage={featuresPageSeo.ogImage}
        structuredData={featuresPageSeo.structuredData}
        breadcrumbs={[
          { label: 'Home', url: 'https://applyai.jobs' },
          { label: 'Features', url: 'https://applyai.jobs/features' }
        ]}
        faqs={featuresPageSeo.faqs}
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
