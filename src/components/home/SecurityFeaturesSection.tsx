import { Shield, Lock, CheckCircle, UserCheck, FileCheck, Eye, Fingerprint } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-success/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4 px-4 py-2 border-success/30 bg-success/5">
            <Shield className="h-4 w-4 mr-2 inline" />
            Bank-Level Security
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            6 Layers of{" "}
            <span className="bg-gradient-to-r from-success to-primary bg-clip-text text-transparent">
              Fraud Protection
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            The most comprehensive security system in hiring. Every applicant is verified, authenticated, 
            and validated before employers see their profile.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {securityLayers.map((layer) => {
            const Icon = layer.icon;
            return (
              <Card key={layer.step} className="relative overflow-hidden border-2 hover:border-success/30 transition-all">
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="font-bold">
                    Step {layer.step}
                  </Badge>
                </div>
                <CardHeader>
                  <div className={`w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mb-3`}>
                    <Icon className={`h-6 w-6 ${layer.color}`} />
                  </div>
                  <CardTitle className="text-lg">{layer.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm">
                    {layer.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-success">100%</CardTitle>
              <CardDescription>MFA Verification Rate</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Every single interview requires multi-factor authentication
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-primary">0</CardTitle>
              <CardDescription>Confirmed Fraud Cases</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Our 6-layer system has prevented all attempted fraud
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-secondary">48hrs</CardTitle>
              <CardDescription>Avg. Verification Time</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Fast hiring without compromising security
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 bg-muted/30 rounded-xl p-8 border border-border">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center shrink-0">
              <Shield className="h-8 w-8 text-success" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-xl font-bold mb-2">For Employers: Position-Based Pricing</h3>
              <p className="text-muted-foreground mb-4">
                Pay per position annually, not per applicant. Includes 30% overhead calculation. 
                Maximum 5 positions per contract. All security features included at no extra cost.
              </p>
              <p className="text-sm font-medium">
                Example: $100,000 position = $130,000 annual fee • Unlimited verified interviews
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
