import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Clock } from "lucide-react";

export const ATSIntegrationList = () => {
  const integrations = [
    {
      name: "Greenhouse",
      type: "Native Integration",
      setupTime: "1-2 hours",
      features: ["Bi-directional sync", "Real-time updates", "Custom fields support"],
      badge: "Most Popular",
      badgeColor: "bg-primary text-white",
    },
    {
      name: "Lever",
      type: "API Integration",
      setupTime: "2-3 hours",
      features: ["Candidate sync", "Interview scheduling", "Application tracking"],
      badge: "Popular",
      badgeColor: "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400",
    },
    {
      name: "Workday",
      type: "Enterprise Integration",
      setupTime: "1-2 weeks",
      features: ["HRIS sync", "Compliance reporting", "Advanced security"],
      badge: "Enterprise",
      badgeColor: "bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400",
    },
    {
      name: "BambooHR",
      type: "Direct Sync",
      setupTime: "1-2 hours",
      features: ["Employee data sync", "Onboarding integration", "HR workflows"],
      badge: "Quick Setup",
      badgeColor: "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400",
    },
    {
      name: "iCIMS",
      type: "API Integration",
      setupTime: "2-4 hours",
      features: ["Talent acquisition sync", "Workflow automation", "Reporting"],
      badge: "Popular",
      badgeColor: "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400",
    },
    {
      name: "Custom ATS",
      type: "REST API",
      setupTime: "Variable",
      features: ["Full API access", "Custom webhooks", "Flexible integration"],
      badge: "API Available",
      badgeColor: "bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400",
    },
  ];

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-3xl">ATS & HRIS Integrations</CardTitle>
        <p className="text-muted-foreground mt-2">
          Seamlessly connect with your existing recruitment tools. We support all major ATS platforms and custom integrations.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          {integrations.map((integration, index) => (
            <Card key={index} className="border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{integration.name}</h3>
                    <p className="text-sm text-muted-foreground">{integration.type}</p>
                  </div>
                  <Badge className={integration.badgeColor}>
                    {integration.badge}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-2 mb-4 text-sm">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">
                    Setup time: <span className="font-medium text-foreground">{integration.setupTime}</span>
                  </span>
                </div>
                
                <ul className="space-y-2">
                  {integration.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg border border-primary/20">
          <div className="flex items-start gap-3">
            <Zap className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-foreground mb-1">Don't see your ATS?</p>
              <p className="text-sm text-muted-foreground">
                We offer custom integrations for Enterprise plans via our REST API and webhooks. 
                Contact our sales team to discuss your specific requirements.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
