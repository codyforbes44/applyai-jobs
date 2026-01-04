import { Shield, Lock, CheckCircle, UserCheck, FileCheck, Eye, Fingerprint } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";

export const SecurityFeaturesSection = () => {
  const securityLayers = [
    {
      step: 1,
      title: "Multi-Factor Authentication",
      description: "6-digit code sent to email before every interview",
      icon: Lock,
      color: "text-success"
    },
    {
      step: 2,
      title: "Compensation Verification",
      description: "Candidates acknowledge salary and start date requirements",
      icon: CheckCircle,
      color: "text-primary"
    },
    {
      step: 3,
      title: "ID Verification",
      description: "Real ID, passport, or government-issued identification required",
      icon: UserCheck,
      color: "text-primary"
    },
    {
      step: 4,
      title: "Background Checks",
      description: "Education, employment, and record verification included",
      icon: FileCheck,
      color: "text-primary"
    },
    {
      step: 5,
      title: "Knowledge-Based Authentication",
      description: "Personal questions only the real person can answer",
      icon: Eye,
      color: "text-primary"
    },
    {
      step: 6,
      title: "Anti-Deepfake Technology",
      description: "Voice analysis detects AI-generated or manipulated audio",
      icon: Fingerprint,
      color: "text-primary"
    }
  ];

  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-background to-success/5">
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <div className="text-center mb-8 sm:mb-10">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="mb-3 sm:mb-4"
          >
            6 Layers of{" "}
            <span className="bg-gradient-to-r from-success to-primary bg-clip-text text-transparent">
              Fraud Protection
            </span>
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', tabletPortrait: 'lg' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            The most comprehensive security system in hiring. Every applicant is verified, authenticated, 
            and validated before employers see their profile.
          </ResponsiveText>
        </div>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }}
          gap="md"
        >
          {securityLayers.map((layer) => {
            const Icon = layer.icon;
            return (
              <Card key={layer.step} className="relative overflow-hidden border-2 hover:border-success/30 transition-all">
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                  <Badge variant="secondary" className="font-bold text-xs sm:text-sm">
                    Step {layer.step}
                  </Badge>
                </div>
                <CardHeader className="p-4 sm:p-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-success/10 rounded-lg flex items-center justify-center mb-2 sm:mb-3">
                    <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${layer.color}`} />
                  </div>
                  <CardTitle className="text-base sm:text-lg">{layer.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
                  <CardDescription className="text-xs sm:text-sm">
                    {layer.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </ResponsiveGrid>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 3 }}
          gap="md"
          className="mt-8 sm:mt-12"
        >
          <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-xl sm:text-2xl font-bold text-success">100%</CardTitle>
              <CardDescription className="text-xs sm:text-sm">MFA Verification Rate</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Every single interview requires multi-factor authentication
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-xl sm:text-2xl font-bold text-primary">0</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Confirmed Fraud Cases</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Our 6-layer system has prevented all attempted fraud
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-xl sm:text-2xl font-bold text-secondary">48hrs</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Avg. Verification Time</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Fast hiring without compromising security
              </p>
            </CardContent>
          </Card>
        </ResponsiveGrid>

        <div className="mt-8 sm:mt-12 bg-muted/30 rounded-xl p-6 sm:p-8 border border-border">
          <ResponsiveStack
            direction={{ mobile: 'col', tabletLandscape: 'row' }}
            gap="md"
            align="center"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-success/20 rounded-full flex items-center justify-center shrink-0">
              <Shield className="h-7 w-7 sm:h-8 sm:w-8 text-success" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <ResponsiveText
                as="h3"
                size={{ mobile: 'lg', tabletPortrait: 'xl' }}
                weight="bold"
                className="mb-2"
              >
                For Employers: Position-Based Pricing
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'sm', tabletPortrait: 'base' }}
                className="text-muted-foreground mb-3 sm:mb-4"
              >
                Pay per position annually, not per applicant. Includes 30% overhead calculation. 
                Maximum 5 positions per contract. All security features included at no extra cost.
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                weight="medium"
              >
                Example: $100,000 position = $130,000 annual fee • Unlimited verified interviews
              </ResponsiveText>
            </div>
          </ResponsiveStack>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
