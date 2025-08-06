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
    <section className="py-12 bg-gradient-to-br from-background to-muted/20">
      <div className="px-4">
        <div className="text-center mb-8 animate-fade-in">
          <Badge variant="outline" className="mb-4 px-4 py-2 text-sm border-primary/30 bg-primary/5">
            Simple Process
          </Badge>
          <h2 className="text-2xl font-bold mb-3 animate-fade-in-up">How It Works</h2>
          <p className="text-base text-muted-foreground leading-relaxed animate-slide-in-left">
            From application to hire in minutes, not weeks
          </p>
        </div>
        
        <div className="space-y-4">
          {processSteps.map((step, index) => (
            <Card 
              key={index} 
              className="border-0 bg-background/80 backdrop-blur-sm hover:bg-background/95 hover:shadow-lg hover:scale-105 transition-all duration-300 rounded-2xl animate-slide-in-left"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary-hover rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-base font-bold text-primary-foreground">{step.step}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <step.icon className="h-5 w-5 text-primary flex-shrink-0" />
                      <h3 className="font-semibold text-base">{step.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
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