import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PricingSection } from "@/components/pricing/PricingSection";
import { SecurityBadges } from "@/components/common/SecurityBadges";
import { FreeForJobSeekersBanner } from "@/components/pricing/FreeForJobSeekersBanner";
import { RefundPolicyCard } from "@/components/pricing/RefundPolicyCard";
import { SecurityFeaturesByTier } from "@/components/pricing/SecurityFeaturesByTier";
import { ResponsiveContainer, ResponsiveText } from "@/components/ui/responsive";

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
      <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
        <FreeForJobSeekersBanner />
      </ResponsiveContainer>
      <PricingSection />
      
      <section className="py-12 sm:py-16">
        <ResponsiveContainer maxWidth="xl" padding="md" className="space-y-8 sm:space-y-12">
          <RefundPolicyCard />
          <SecurityFeaturesByTier />
        </ResponsiveContainer>
      </section>
      
      {/* Security Trust Section */}
      <section className="py-12 sm:py-16 bg-muted/30">
        <ResponsiveContainer maxWidth="lg" padding="md">
          <div className="text-center mb-6 sm:mb-8">
            <ResponsiveText
              as="h2"
              size={{ mobile: 'xl', tabletPortrait: '2xl', desktop: '3xl' }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="mb-3 text-foreground"
            >
              Enterprise-Grade Security on All Plans
            </ResponsiveText>
            <p className="text-sm sm:text-base text-muted-foreground">
              Every tier includes our comprehensive security features and compliance standards
            </p>
          </div>
          <SecurityBadges variant="detailed" />
        </ResponsiveContainer>
      </section>
    </Layout>
  );
};

export default Pricing;
