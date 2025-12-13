import { Shield, Lock, CheckCircle, Server } from "lucide-react";

export const SocialProofSection = () => {
  const partners = [
    { name: "OpenAI", description: "Advanced AI Analysis" },
    { name: "ElevenLabs", description: "Voice Technology" },
    { name: "Supabase", description: "Secure Infrastructure" }
  ];

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-background via-accent/20 to-background">
      <div className="container mx-auto max-w-6xl">
        {/* Technology Partners */}
        <div className="text-center mb-16">
          <h3 className="text-xl font-semibold mb-8 text-foreground">
            Powered by Industry-Leading Technology
          </h3>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
            {partners.map((partner) => (
              <div key={partner.name} className="text-center">
                <div className="text-2xl font-bold text-foreground mb-1">
                  {partner.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {partner.description}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="bg-accent/30 border border-border rounded-lg p-8 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Enterprise-grade security and compliance
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-foreground">
            <span className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-success" />
              SOC 2 Monitoring
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-success" />
              GDPR Compliant
            </span>
            <span className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-success" />
              256-bit Encryption
            </span>
            <span className="flex items-center gap-2">
              <Server className="w-4 h-4 text-success" />
              24/7 Monitoring
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialProofSection;
