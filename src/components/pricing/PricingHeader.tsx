import { Badge } from "@/components/ui/badge";
import { Brain, Mic, Zap } from "lucide-react";

export const PricingHeader = () => {
  return (
    <div className="text-center max-w-4xl mx-auto">
      <div className="flex justify-center gap-2 mb-6">
        <Badge variant="secondary" className="flex items-center gap-1">
          <Brain className="h-3 w-3" />
          AI-Powered
        </Badge>
        <Badge variant="outline" className="flex items-center gap-1">
          <Mic className="h-3 w-3" />
          Voice Interviews
        </Badge>
        <Badge variant="secondary" className="flex items-center gap-1">
          <Zap className="h-3 w-3" />
          Real-time Matching
        </Badge>
      </div>
      
      <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
        Post Jobs & Find Top Talent
      </h1>
      
      <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
        AI-powered recruitment platform for employers. Post jobs, screen candidates with AI interviews, 
        and find the perfect match faster. Job seekers always apply for free.
      </p>
      
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-sm font-medium text-primary">
        <Brain className="h-4 w-4" />
        Powered by OpenAI, Anthropic & ElevenLabs
      </div>
    </div>
  );
};