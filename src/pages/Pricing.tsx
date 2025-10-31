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
        title="Position-Based Pricing with Security Included | Apply AI" 
        description="Annual position-based pricing starting at $130k/year (includes 30% overhead). Enterprise-grade security on all plans: MFA, background checks, and SOC 2 compliance." 
        ogImage="/og-image-apply-ai-v3-security.png"
        structuredData={{
          '@type': 'Product',
          name: 'Apply AI Secure Hiring Platform',
          description: 'Position-based pricing with enterprise security included',
          offers: {
            '@type': 'AggregateOffer',
            lowPrice: '130000',
            highPrice: '300000',
            priceCurrency: 'USD',
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price: '130000',
              priceCurrency: 'USD',
              unitText: 'per position per year'
            }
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