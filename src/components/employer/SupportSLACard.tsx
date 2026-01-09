import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Mail, MessageCircle, Phone, Shield } from "lucide-react";

export const SupportSLACard = () => {
  const supportTiers = [
    {
      plan: "Professional",
      responseTime: "24 hours",
      channels: ["Email support"],
      features: ["Business hours coverage", "Knowledge base access", "Community forum"],
      icon: Mail,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      plan: "Premium",
      responseTime: "4 hours",
      channels: ["Email support", "Priority Slack channel"],
      features: ["Extended hours coverage", "Video call support", "Priority queue", "Onboarding assistance"],
      icon: MessageCircle,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      plan: "Enterprise",
      responseTime: "1 hour",
      channels: ["24/7 phone support", "Dedicated Slack", "Email"],
      features: [
        "24/7 premium support",
        "Dedicated success manager",
        "Custom SLA available",
        "Emergency hotline",
        "Quarterly business reviews",
      ],
      icon: Phone,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
  ];

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <CardTitle className="text-3xl">Support & Service Level Agreements</CardTitle>
          <Badge variant="secondary" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            99.9% Uptime Guarantee
          </Badge>
        </div>
        <p className="text-muted-foreground mt-2">
          Get the support you need, when you need it. All plans include comprehensive support with clear SLAs.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
          {supportTiers.map((tier, index) => {
            const Icon = tier.icon;
            return (
              <Card key={index} className="border-border hover:border-primary/30 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-3 rounded-lg ${tier.bgColor}`}>
                      <Icon className={`h-6 w-6 ${tier.color}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg text-foreground">{tier.plan}</h3>
                      <Badge variant="outline" className="mt-1">
                        <Clock className="h-3 w-3 mr-1" />
                        {tier.responseTime}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm font-medium text-foreground mb-2">Support Channels:</p>
                    <ul className="space-y-1">
                      {tier.channels.map((channel, channelIndex) => (
                        <li key={channelIndex} className="text-sm text-muted-foreground">
                          • {channel}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Included:</p>
                    <ul className="space-y-1">
                      {tier.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="text-sm text-muted-foreground">
                          • {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Platform Uptime
            </h4>
            <p className="text-sm text-muted-foreground">
              We guarantee 99.9% uptime with real-time status monitoring. Any downtime is proactively communicated 
              and credited to your account.
            </p>
          </div>
          
          <div className="p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              Contact Support
            </h4>
            <p className="text-sm text-muted-foreground mb-2">
              Need help? Reach our support team:
            </p>
            <a href="mailto:support@aiapply.dev" className="text-sm text-primary hover:underline font-medium">
              support@aiapply.dev
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
