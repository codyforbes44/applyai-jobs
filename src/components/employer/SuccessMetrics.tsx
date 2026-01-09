import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Clock, Mic, Brain, AlertTriangle } from "lucide-react";

export const SuccessMetrics = () => {
  const capabilities = [
    {
      label: "6-Layer Security",
      description: "MFA, AI deepfake detection, behavioral analysis, and KBA verification",
      icon: Shield,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "24/7 AI Interviews",
      description: "Candidates complete interviews on their schedule, removing bottlenecks",
      icon: Clock,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "Voice AI Technology",
      description: "Natural conversations powered by ElevenLabs for authentic assessment",
      icon: Mic,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      label: "Skills-Based Evaluation",
      description: "AI assesses actual competencies through conversation, not just resume claims",
      icon: Brain,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
  ];

  const useCases = [
    {
      industry: "High-Volume Hiring",
      description: "Reduce screening bottlenecks with 24/7 AI interviews that filter candidates automatically",
    },
    {
      industry: "Specialized Roles",
      description: "Verify skills and credentials through AI-powered assessment conversations",
    },
    {
      industry: "Fraud Prevention",
      description: "Multi-layer security filters out fake identities and impersonation attempts",
    },
  ];

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-3xl">Platform Capabilities</CardTitle>
        <p className="text-muted-foreground mt-2">
          How Apply AI combines fraud prevention with AI-powered assessment
        </p>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Key Capabilities */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {capabilities.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <div key={index} className="text-center">
                <div className={`w-16 h-16 mx-auto mb-3 rounded-full ${capability.bgColor} flex items-center justify-center`}>
                  <Icon className={`h-8 w-8 ${capability.color}`} />
                </div>
                <div className="font-semibold text-foreground mb-2">{capability.label}</div>
                <p className="text-sm text-muted-foreground">{capability.description}</p>
              </div>
            );
          })}
        </div>

        {/* Use Cases */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-foreground mb-4">Common Use Cases</h3>
          {useCases.map((useCase, index) => (
            <Card key={index} className="border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="secondary">{useCase.industry}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{useCase.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="p-4 bg-muted/50 rounded-lg flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Note:</strong> Results vary based on industry, 
            implementation, and specific use cases. Contact us for a personalized assessment 
            of how Apply AI can fit your organization's needs.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
