import { Badge } from "@/components/ui/badge";
import { Sparkles, Zap, Shield, Target } from "lucide-react";

export default function FeaturesHero() {
  const highlights = [
    { icon: Zap, text: "AI-Powered", color: "text-yellow-500" },
    { icon: Target, text: "Smart Matching", color: "text-blue-500" },
    { icon: Shield, text: "Enterprise Secure", color: "text-green-500" },
    { icon: Sparkles, text: "24/7 Available", color: "text-purple-500" }
  ];

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center animate-fade-in">
          <Badge variant="outline" className="mb-6 px-4 py-2 text-sm border-primary/30 bg-primary/5">
            ✨ Next-Generation Recruitment Platform
          </Badge>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Powerful Features That
            <span className="block bg-gradient-to-r from-primary via-primary-hover to-secondary bg-clip-text text-transparent">
              Transform Hiring
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            From AI-powered interviews to intelligent job matching, discover how Apply AI revolutionizes 
            the way companies hire and candidates find their dream jobs.
          </p>
          
          {/* Feature Highlights */}
          <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
            {highlights.map((highlight, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/80 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:scale-105"
              >
                <highlight.icon className={`h-5 w-5 ${highlight.color}`} />
                <span className="text-sm font-medium">{highlight.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
