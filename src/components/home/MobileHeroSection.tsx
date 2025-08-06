import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Sparkles, ArrowRight, Play, PhoneOff, Mic, Volume2, Zap, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/hooks/useDemo";
import { useIsMobile } from "@/hooks/use-mobile";

export const MobileHeroSection = () => {
  const [jobTitle, setJobTitle] = useState("");
  const navigate = useNavigate();
  const { activeDemo, demoJobData, demoMessages, conversation, startDemo, endDemo } = useDemo();
  const isMobile = useIsMobile();

  const handleSearch = () => {
    navigate("/jobs");
  };

  const handleQuickApply = () => {
    navigate("/jobs");
  };

  return (
    <section className="relative bg-gradient-to-br from-primary/5 via-background to-secondary/5 pt-6 pb-12 overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="px-4 relative">
        {/* Mobile Hero */}
        <div className="text-center mb-8">
          <Badge variant="outline" className="mb-4 px-3 py-1 text-xs">
            <Sparkles className="h-3 w-3 mr-1" />
            AI-Powered
          </Badge>
          <h1 className="text-2xl font-bold text-foreground mb-3 leading-tight">
            Skip Applications,
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
              Start AI Interviews
            </span>
          </h1>
          <p className="text-sm text-muted-foreground mb-6 px-2">
            Experience instant voice interviews with AI. Available 24/7 with real-time feedback.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3 mb-8">
          <Button 
            onClick={handleQuickApply}
            size="lg" 
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-primary to-secondary"
          >
            <Zap className="h-4 w-4 mr-2" />
            Find AI Interview Jobs
          </Button>
          
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by job title..."
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="pl-10 h-11 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          
          {/* Voice Alternative */}
          <div className="text-center py-3 border-t border-border/30">
            <p className="text-xs text-muted-foreground mb-2">
              Or search by voice
            </p>
            <Button 
              variant="outline"
              size="sm"
              onClick={() => window.location.href = 'tel:+14782427759'}
              className="h-9 px-4 text-xs"
            >
              <Phone className="h-3 w-3 mr-2" />
              Call 478-AI-APPLY
            </Button>
          </div>
        </div>

        {/* Mobile Demo */}
        <Card className={`transition-all duration-300 mb-6 ${activeDemo ? 'bg-primary/5 border-primary/30' : 'bg-background/50 border-primary/10'}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${conversation.status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                <span className="text-xs font-medium">
                  {activeDemo ? 'Live Demo' : 'AI Demo'}
                </span>
              </div>
              <Button 
                variant="outline"
                size="sm"
                onClick={() => window.location.href = 'tel:+14782427759'}
                className="h-7 px-3 text-xs"
              >
                <Play className="h-3 w-3 mr-1" />
                Start Demo
              </Button>
            </div>
            
            {!activeDemo ? (
              <div className="text-left">
                <p className="text-xs text-muted-foreground mb-2">
                  Experience our AI interviewer live! Try the demo to see how it works.
                </p>
                <div className="bg-accent/30 rounded p-2">
                  <p className="text-xs italic">
                    "Hello! Can you tell me about your background and what interests you about this position?"
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-center p-3 bg-gradient-to-r from-primary/10 to-secondary/10 rounded">
                  {conversation.status === 'connected' && conversation.isSpeaking && (
                    <div className="flex items-center gap-2">
                      <Volume2 className="h-4 w-4 text-primary animate-pulse" />
                      <span className="text-xs font-medium">AI Speaking...</span>
                    </div>
                  )}
                  {conversation.status === 'connected' && !conversation.isSpeaking && (
                    <div className="flex items-center gap-2">
                      <Mic className="h-4 w-4 text-red-500 animate-pulse" />
                      <span className="text-xs font-medium">Your turn to speak...</span>
                    </div>
                  )}
                  {conversation.status !== 'connected' && (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-xs text-muted-foreground">Connecting...</span>
                    </div>
                  )}
                </div>
                
                {demoMessages.length > 0 && (
                  <div className="max-h-24 overflow-y-auto space-y-1">
                    {demoMessages.slice(-2).map((message, index) => (
                      <div key={index} className={`text-xs p-2 rounded ${message.type === 'user' ? 'bg-primary/10 ml-2' : 'bg-accent/50 mr-2'}`}>
                        <span className="font-medium">{message.type === 'user' ? 'You:' : 'AI:'}</span> {message.content}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Value Props */}
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-accent/20 rounded-lg p-3">
            <div className="text-primary font-semibold text-lg">24/7</div>
            <div className="text-xs text-muted-foreground">Available</div>
          </div>
          <div className="bg-accent/20 rounded-lg p-3">
            <div className="text-primary font-semibold text-lg">Instant</div>
            <div className="text-xs text-muted-foreground">Feedback</div>
          </div>
        </div>
      </div>
    </section>
  );
};