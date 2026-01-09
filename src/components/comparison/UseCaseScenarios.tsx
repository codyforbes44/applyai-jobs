import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, AlertTriangle, Building2, Users, Globe, Rocket } from "lucide-react";

export const UseCaseScenarios = () => {
  const scenarios = [
    {
      icon: Building2,
      title: "High-Security Industries",
      subtitle: "Healthcare, Finance, Government",
      traditional: { status: 'warning', text: 'Insufficient security' },
      ai: { status: 'no', text: 'No verification' },
      tenstreet: { status: 'no', text: 'Wrong industry' },
      applyai: { status: 'yes', text: 'Fraud prevention critical' }
    },
    {
      icon: Users,
      title: "High-Volume Hiring",
      subtitle: "Retail, Logistics, Call Centers",
      traditional: { status: 'warning', text: 'Slow manual screening' },
      ai: { status: 'no', text: 'Cost per assessment adds up' },
      tenstreet: { status: 'warning', text: 'Only for transportation' },
      applyai: { status: 'yes', text: 'Unlimited interviews per position' }
    },
    {
      icon: Globe,
      title: "Remote-First Companies",
      subtitle: "Distributed teams, work-from-anywhere",
      traditional: { status: 'warning', text: 'Trust-based only' },
      ai: { status: 'warning', text: 'Video can be faked' },
      tenstreet: { status: 'no', text: 'Not designed for remote' },
      applyai: { status: 'yes', text: 'Identity verification essential' }
    },
    {
      icon: Rocket,
      title: "Startups & SMBs",
      subtitle: "Fast-growing companies",
      traditional: { status: 'no', text: 'Too expensive, complex' },
      ai: { status: 'warning', text: 'No full platform' },
      tenstreet: { status: 'no', text: 'Too specialized' },
      applyai: { status: 'yes', text: 'All-in-one solution' }
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'yes':
        return <Check className="h-5 w-5 text-primary" />;
      case 'no':
        return <X className="h-5 w-5 text-destructive" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
  };

  return (
    <section className="py-12 sm:py-16 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">Which Solution Fits Your Use Case?</h2>
          <p className="text-base sm:text-lg text-muted-foreground">See which platform is right for your industry</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
          {scenarios.map((scenario, idx) => (
            <Card key={idx}>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <scenario.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl mb-1">{scenario.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{scenario.subtitle}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  {getStatusIcon(scenario.traditional.status)}
                  <div>
                    <p className="text-sm font-medium">Traditional ATS</p>
                    <p className="text-xs text-muted-foreground">{scenario.traditional.text}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  {getStatusIcon(scenario.ai.status)}
                  <div>
                    <p className="text-sm font-medium">AI Tools</p>
                    <p className="text-xs text-muted-foreground">{scenario.ai.text}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  {getStatusIcon(scenario.tenstreet.status)}
                  <div>
                    <p className="text-sm font-medium">Tenstreet</p>
                    <p className="text-xs text-muted-foreground">{scenario.tenstreet.text}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  {getStatusIcon(scenario.applyai.status)}
                  <div>
                    <p className="text-sm font-bold text-primary">Apply AI</p>
                    <p className="text-xs font-medium">{scenario.applyai.text}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
