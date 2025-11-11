import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { StickyComparisonToolbar } from "@/components/comparison/StickyComparisonToolbar";
import { ComparisonHero } from "@/components/comparison/ComparisonHero";
import { ComparisonTable } from "@/components/comparison/ComparisonTable";
import { SecurityStackComparison } from "@/components/comparison/SecurityStackComparison";
import { CostCalculator } from "@/components/comparison/CostCalculator";
import { UseCaseScenarios } from "@/components/comparison/UseCaseScenarios";
import { FeatureGapGrid } from "@/components/comparison/FeatureGapGrid";
import { MigrationCTA } from "@/components/comparison/MigrationCTA";
import { ComparisonFAQ } from "@/components/comparison/ComparisonFAQ";

export default function Comparison() {
  return (
    <Layout>
      <SEO 
        title="Apply AI vs Traditional ATS & AI Hiring Tools - Security Comparison 2025"
        description="See how Apply AI's 7-layer fraud protection compares to Greenhouse, Lever, HireVue, Tenstreet, and other hiring platforms. Zero fraud cases, 100% MFA verification, and position-based pricing."
        keywords={['ATS comparison', 'AI hiring tools comparison', 'Apply AI vs Greenhouse', 'Apply AI vs Lever', 'secure ATS', 'hiring platform comparison', 'recruitment software comparison']}
        breadcrumbs={[
          { label: 'Home', url: 'https://applyai.jobs' },
          { label: 'Comparison', url: 'https://applyai.jobs/comparison' }
        ]}
      />
      
      <StickyComparisonToolbar />
      
      <div className="min-h-screen bg-background">
        <ComparisonHero />
        <div id="comparison-table">
          <ComparisonTable />
        </div>
        <div id="security-stack">
          <SecurityStackComparison />
        </div>
        <div id="cost-calculator">
          <CostCalculator />
        </div>
        <div id="use-cases">
          <UseCaseScenarios />
        </div>
        <div id="feature-gap">
          <FeatureGapGrid />
        </div>
        <div id="migration">
          <MigrationCTA />
        </div>
        <div id="faq">
          <ComparisonFAQ />
        </div>
      </div>
    </Layout>
  );
}
