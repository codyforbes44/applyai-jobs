import { PricingHeader } from "./PricingHeader";
import { PricingGrid } from "./PricingGrid";
import { PricingFAQ } from "./PricingFAQ";

export const PricingSection = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background">
      <div className="container mx-auto px-4 py-16 space-y-16">
        <PricingHeader />
        <PricingGrid />
        <PricingFAQ />
      </div>
    </div>
  );
};