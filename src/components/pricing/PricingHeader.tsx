export const PricingHeader = () => {
  return (
    <div className="text-center space-y-6">
      <div className="inline-flex items-center px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium">
        🚀 Limited Time: Save up to 30%
      </div>
      <h1 className="text-4xl md:text-6xl font-bold text-foreground">
        Revolutionary AI Recruitment
        <span className="block bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          Starting at $0
        </span>
      </h1>
      <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
        Replace $15-25K per hire recruiting costs with AI-powered voice interviews. 
        <span className="text-primary font-semibold">95% accuracy</span>, 24/7 availability, 
        zero bias. Early adopters save 30%.
      </p>
      <div className="flex justify-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          ✓ ElevenLabs Voice AI Technology
        </div>
        <div className="flex items-center gap-1">
          ✓ Cancel Anytime
        </div>
        <div className="flex items-center gap-1">
          ✓ 14-Day Money Back Guarantee
        </div>
      </div>
    </div>
  );
};