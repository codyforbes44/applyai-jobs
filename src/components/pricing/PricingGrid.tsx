import { PricingCard } from "./PricingCard";
import { pricingPlans } from "./pricingData";
import { ResponsiveGrid } from "@/components/ui/responsive";

export const PricingGrid = () => {
  return (
    <ResponsiveGrid 
      cols={{ mobile: 1, tabletLandscape: 3 }} 
      gap="md"
      className="max-w-6xl mx-auto"
    >
      {pricingPlans.map((plan, index) => (
        <PricingCard 
          key={plan.id} 
          plan={plan} 
          isPopular={index === 0}
        />
      ))}
    </ResponsiveGrid>
  );
};
