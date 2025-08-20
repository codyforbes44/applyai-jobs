import { PricingCard } from "./PricingCard";
import { pricingPlans } from "./pricingData";

export const PricingGrid = () => {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
      {pricingPlans.map((plan, index) => (
        <PricingCard 
          key={plan.id} 
          plan={plan} 
          isPopular={index === 1} // Professional plan
        />
      ))}
    </div>
  );
};