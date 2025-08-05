import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Mic, BarChart3, CheckCircle } from "lucide-react";

export const MobileInterviewProcessSection = () => {
  const processSteps = [
    {
      icon: MessageSquare,
      title: "Choose Position",
      description: "Browse AI-powered job opportunities",
      step: "1"
    },
    {
      icon: Mic,
      title: "Start Interview",
      description: "Begin instant voice conversation with AI",
      step: "2"
    },
    {
      icon: BarChart3,
      title: "Get Feedback",
      description: "Receive real-time analysis and scoring",
      step: "3"
    },
    {
      icon: CheckCircle,
      title: "Connect",
      description: "Get matched with interested employers",
      step: "4"
    }
  ];

  return (
    <section className="py-8">
      <div className="px-4">
        <div className="text-center mb-6">
          <Badge variant="outline" className="mb-2 px-3 py-1 text-xs">
            Simple Process
          </Badge>
          <h2 className="text-xl font-bold mb-2">How It Works</h2>
          <p className="text-sm text-muted-foreground">
            From application to hire in minutes, not weeks
          </p>
        </div>
        
        <div className="space-y-4">
          {processSteps.map((step, index) => (
            <Card key={index} className="border-0 bg-background/50 hover:bg-background/80 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">{step.step}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <step.icon className="h-4 w-4 text-primary flex-shrink-0" />
                      <h3 className="font-semibold text-sm">{step.title}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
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