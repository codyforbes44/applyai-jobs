import { Shield, Lock, CheckCircle, Server } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack } from "@/components/ui/responsive";

export const SocialProofSection = () => {
  const partners = [
    { name: "OpenAI", description: "Advanced AI Analysis" },
    { name: "ElevenLabs", description: "Voice Technology" },
    { name: "Supabase", description: "Secure Infrastructure" }
  ];

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-b from-background via-accent/20 to-background">
      <ResponsiveContainer maxWidth="lg" padding="md">
        {/* Technology Partners */}
        <div className="text-center mb-12 sm:mb-16">
          <h3 className="text-lg sm:text-xl font-semibold mb-6 sm:mb-8 text-foreground">
            Powered by Industry-Leading Technology
          </h3>
          <ResponsiveStack 
            direction={{ mobile: 'col', tabletPortrait: 'row' }} 
            gap="lg" 
            align="center" 
            justify="center"
            className="flex-wrap"
          >
            {partners.map((partner) => (
              <div key={partner.name} className="text-center min-w-[120px]">
                <div className="text-xl sm:text-2xl font-bold text-foreground mb-1">
                  {partner.name}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  {partner.description}
                </div>
              </div>
            ))}
          </ResponsiveStack>
        </div>

        {/* Trust Indicators */}
        <div className="bg-accent/30 border border-border rounded-lg p-6 sm:p-8 text-center">
          <p className="text-xs sm:text-sm text-muted-foreground mb-4">
            Enterprise-grade security and compliance
          </p>
          <ResponsiveGrid 
            cols={{ mobile: 2, tabletPortrait: 4 }} 
            gap="sm"
            className="max-w-3xl mx-auto"
          >
            <span className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm font-medium text-foreground p-2 min-h-[44px]">
              <Shield className="w-4 h-4 text-success flex-shrink-0" />
              <span className="text-center">SOC 2 Monitoring</span>
            </span>
            <span className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm font-medium text-foreground p-2 min-h-[44px]">
              <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
              <span className="text-center">GDPR Compliant</span>
            </span>
            <span className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm font-medium text-foreground p-2 min-h-[44px]">
              <Lock className="w-4 h-4 text-success flex-shrink-0" />
              <span className="text-center">256-bit Encryption</span>
            </span>
            <span className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm font-medium text-foreground p-2 min-h-[44px]">
              <Server className="w-4 h-4 text-success flex-shrink-0" />
              <span className="text-center">24/7 Monitoring</span>
            </span>
          </ResponsiveGrid>
        </div>
      </ResponsiveContainer>
    </section>
  );
};

export default SocialProofSection;
