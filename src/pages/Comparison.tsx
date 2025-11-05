import { SEO } from "@/components/SEO";
import { ComparisonHero } from "@/components/comparison/ComparisonHero";
import { ComparisonTable } from "@/components/comparison/ComparisonTable";
import { SecurityStackComparison } from "@/components/comparison/SecurityStackComparison";
import { CostCalculator } from "@/components/comparison/CostCalculator";
import { UseCaseScenarios } from "@/components/comparison/UseCaseScenarios";
import { FeatureGapGrid } from "@/components/comparison/FeatureGapGrid";
import { MigrationCTA } from "@/components/comparison/MigrationCTA";
import { ComparisonFAQ } from "@/components/comparison/ComparisonFAQ";
import Footer from "@/components/Footer";

export default function Comparison() {
  return (
    <>
      <SEO 
        title="Apply AI vs Traditional ATS & AI Hiring Tools - Security Comparison 2025"
        description="See how Apply AI's 7-layer fraud protection compares to Greenhouse, Lever, HireVue, Tenstreet, and other hiring platforms. Zero fraud cases, 100% MFA verification, and position-based pricing."
      />
      
      <div className="min-h-screen bg-background">
        <ComparisonHero />
        <ComparisonTable />
        <SecurityStackComparison />
        <CostCalculator />
        <UseCaseScenarios />
        <FeatureGapGrid />
        <MigrationCTA />
        <ComparisonFAQ />
        <Footer />
      </div>
    </>
  );
}
