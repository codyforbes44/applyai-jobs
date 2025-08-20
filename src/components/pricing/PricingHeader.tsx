export const PricingHeader = () => {
  return (
    <div className="text-center space-y-6">
      <div className="inline-flex items-center px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium">
        💎 Choose Your Plan
      </div>
      <h1 className="text-4xl md:text-6xl font-bold text-foreground">
        Simple, Transparent
        <span className="block bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          Pricing
        </span>
      </h1>
      <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
        Start free and scale as you grow. No hidden fees, no surprises. 
        Cancel anytime.
      </p>
    </div>
  );
};