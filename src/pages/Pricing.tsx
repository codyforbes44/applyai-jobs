import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PricingSection } from "@/components/pricing/PricingSection";
import { SecurityBadges } from "@/components/common/SecurityBadges";
import { FreeForJobSeekersBanner } from "@/components/pricing/FreeForJobSeekersBanner";
import { RefundPolicyCard } from "@/components/pricing/RefundPolicyCard";
import { SecurityFeaturesByTier } from "@/components/pricing/SecurityFeaturesByTier";

const Pricing = () => {
  return (
    <Layout>
      <SEO 
        title="Pricing Plans - Apply AI" 
        description="Choose the perfect plan for your AI-powered recruitment needs. Start free or upgrade to unlock advanced features." 
        structuredData={{
          '@type': 'Product',
          name: 'Apply AI Pricing Plans',
          description: 'AI-powered recruitment subscription plans',
          offers: {
            '@type': 'AggregateOffer',
            lowPrice: '199',
            highPrice: '799',
            priceCurrency: 'USD'
          }
        }}
      />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <FreeForJobSeekersBanner />
      </div>
      <PricingSection />
      
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl space-y-12">
          <RefundPolicyCard />
          <SecurityFeaturesByTier />
        </div>
      </section>
      
      {/* Security Trust Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-3 text-foreground">
              Enterprise-Grade Security on All Plans
            </h2>
            <p className="text-muted-foreground">
              Every tier includes our comprehensive security features and compliance standards
            </p>
          </div>
          <SecurityBadges variant="detailed" />
        </div>
      </section>
    </Layout>
  );
};

export default Pricing;