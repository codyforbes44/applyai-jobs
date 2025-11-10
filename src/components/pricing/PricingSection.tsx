import { PricingHeader } from "./PricingHeader";
import { PricingGrid } from "./PricingGrid";
import { PricingFAQ } from "./PricingFAQ";
import { FloatingVoiceCTA } from "@/components/voice/FloatingVoiceCTA";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Mic, Zap, Shield } from "lucide-react";

export const PricingSection = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background">
      <div className="container mx-auto px-4 py-16 space-y-16">
        <PricingHeader />
        
        {/* AI Features Showcase */}
        <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-4">Powered by Advanced AI Technology</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Experience the future of recruitment with our cutting-edge AI capabilities
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4">
                <div className="p-3 bg-primary/10 rounded-full w-fit mx-auto mb-3">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">OpenAI & Anthropic</h3>
                <p className="text-sm text-muted-foreground">Advanced AI for intelligent job matching and analysis</p>
                <Badge variant="secondary" className="mt-2">GPT-4 & Claude</Badge>
              </div>
              
              <div className="text-center p-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full w-fit mx-auto mb-3">
                  <Mic className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold mb-2">ElevenLabs Voice</h3>
                <p className="text-sm text-muted-foreground">Natural voice interviews with AI-powered analysis</p>
                <Badge variant="outline" className="mt-2">Real-time AI</Badge>
              </div>
              
              <div className="text-center p-4">
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full w-fit mx-auto mb-3">
                  <Zap className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="font-semibold mb-2">Instant Processing</h3>
                <p className="text-sm text-muted-foreground">Real-time AI feedback and personalized recommendations</p>
                <Badge variant="secondary" className="mt-2">Lightning Fast</Badge>
              </div>
              
              <div className="text-center p-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-full w-fit mx-auto mb-3">
                  <Shield className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="font-semibold mb-2">Enterprise Security</h3>
                <p className="text-sm text-muted-foreground">Bank-level security with encrypted data processing</p>
                <Badge variant="outline" className="mt-2">SOC 2 Compliant</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <PricingGrid />
        <PricingFAQ />
      </div>
      <FloatingVoiceCTA alwaysVisible position="bottom-right" />
    </div>
  );
};