import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Mic, Clock, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const MobileCTASection = () => {
  const navigate = useNavigate();

  const benefits = [
    {
      icon: Mic,
      text: "Voice-powered interviews"
    },
    {
      icon: Clock,
      text: "Available 24/7"
    },
    {
      icon: Shield,
      text: "Bias-free evaluation"
    }
  ];

  return (
    <section className="py-8 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
      <div className="px-4">
        <Card className="border-0 bg-background/80 backdrop-blur-sm shadow-lg">
          <CardContent className="p-6 text-center">
            <Badge variant="outline" className="mb-3 px-3 py-1 text-xs">
              Ready to Start?
            </Badge>
            
            <h2 className="text-xl font-bold mb-2 leading-tight">
              Experience the Future of Interviews Today
            </h2>
            
            <p className="text-sm text-muted-foreground mb-4">
              Join candidates already using AI to land their dream jobs
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-1 bg-accent/30 rounded-full px-3 py-1">
                  <benefit.icon className="h-3 w-3 text-primary" />
                  <span className="text-xs">{benefit.text}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <Button 
                onClick={() => navigate("/jobs")}
                size="lg" 
                className="w-full h-12 text-base font-medium bg-gradient-to-r from-primary to-secondary"
              >
                Start Your AI Interview Journey
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
              
              <p className="text-xs text-muted-foreground">
                No registration required • Start interviewing immediately
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};