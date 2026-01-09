import { Button } from "@/components/ui/button";
import { Building2, MessageSquare } from "lucide-react";
import { ResponsiveContainer } from "@/components/ui/responsive";

interface EmployerHeroSectionProps {
  onStartChat: () => void;
}

export default function EmployerHeroSection({ onStartChat }: EmployerHeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20 py-12 sm:py-16 lg:py-20">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <ResponsiveContainer maxWidth="2xl" padding="lg" className="relative">
        <div className="text-center animate-fade-in">
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 rounded-full mb-6 animate-scale-in">
            <Building2 className="h-5 w-5 text-primary mr-2" />
            <span className="text-sm font-medium text-primary">Employer Partnership</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Partner with{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Apply AI
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
            Join our community of innovative employers and revolutionize your hiring process with 
            AI-powered candidate matching and screening.
          </p>
          
          <div className="flex justify-center">
            <Button 
              size="lg" 
              onClick={onStartChat}
              className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg min-h-[44px] w-full sm:w-auto"
            >
              <MessageSquare className="h-5 w-5 mr-2" />
              Chat with Our Partnership Team
            </Button>
          </div>
          
        </div>
      </ResponsiveContainer>
    </section>
  );
}