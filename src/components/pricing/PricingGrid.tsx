import { PricingCard } from "./PricingCard";
import { pricingPlans } from "./pricingData";

export const PricingGrid = () => {
  return (
    <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
      {pricingPlans.map((plan, index) => (
        <PricingCard 
          key={plan.id} 
          plan={plan} 
          isPopular={index === 0} // Professional plan (now first)
        />
      ))}
    </div>
  );
};