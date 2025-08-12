import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Building2, MessageSquare } from "lucide-react";

interface MobileEmployerHeroSectionProps {
  onStartChat: () => void;
}

export const MobileEmployerHeroSection = ({ onStartChat }: MobileEmployerHeroSectionProps) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20 py-16">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="px-4 relative">
        <div className="text-center animate-fade-in">
          <div className="inline-flex items-center px-3 py-2 bg-primary/10 rounded-full mb-4 animate-scale-in">
            <Building2 className="h-4 w-4 text-primary mr-2" />
            <span className="text-sm font-medium text-primary">Employer Partnership</span>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
            Partner with{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Apply AI
            </span>
          </h1>
          
          <p className="text-lg text-muted-foreground mx-auto mb-6 leading-relaxed px-4">
            Join our community of innovative employers and revolutionize your hiring process with 
            AI-powered candidate matching and screening.
          </p>
          
          <div className="flex justify-center px-4">
            <Button 
              size="lg" 
              onClick={onStartChat}
              className="w-full bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg"
            >
              <MessageSquare className="h-5 w-5 mr-2" />
              Chat with Our Partnership Team
            </Button>
          </div>
          
        </div>
      </div>
    </section>
  );
};