import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PricingSection } from "@/components/pricing/PricingSection";

const Pricing = () => {
  return (
    <Layout>
      <SEO 
        title="Pricing Plans - AI Apply" 
        description="Choose the perfect plan for your AI-powered recruitment needs. Start free or upgrade to unlock advanced features." 
        structuredData={{
          '@type': 'Product',
          name: 'AI Apply Pricing Plans',
          description: 'AI-powered recruitment subscription plans',
          offers: {
            '@type': 'AggregateOffer',
            lowPrice: '199',
            highPrice: '799',
            priceCurrency: 'USD'
          }
        }}
      />
      <PricingSection />
    </Layout>
  );
};

export default Pricing;