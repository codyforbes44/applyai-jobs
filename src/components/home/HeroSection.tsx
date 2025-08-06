import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Sparkles, ArrowRight, Play, PhoneOff, Mic, Volume2, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/hooks/useDemo";

export const HeroSection = () => {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();
  const { activeDemo, demoJobData, demoMessages, conversation, startDemo, endDemo } = useDemo();

  const handleSearch = () => {
    navigate("/jobs");
  };

  return (
    <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16 md:py-24 overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-6 px-4 py-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 mr-2" />
            Powered by Advanced AI Technology
          </Badge>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            The Future of Hiring is
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
              AI-Powered Interviews
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Experience instant AI interviews with voice technology, real-time analysis, and bias-free evaluation. 
            Skip traditional applications and connect directly with opportunities.
          </p>
          
          {/* Enhanced Interactive Demo Preview */}
          <div className="max-w-2xl mx-auto mb-8">
            <Card className={`transition-all duration-300 ${activeDemo ? 'bg-primary/10 border-primary/40' : 'bg-background/50 backdrop-blur border-primary/20'}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${conversation.status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                    <span className="text-sm font-medium">
                      {activeDemo ? 'Live AI Interview Demo' : 'AI Interview Demo'}
                    </span>
                  </div>
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={activeDemo ? endDemo : startDemo}
                    disabled={conversation.status === 'connecting'}
                  >
                    {activeDemo ? (
                      <>
                        <PhoneOff className="h-4 w-4 mr-2" />
                        End Demo
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Start Demo
                      </>
                    )}
                  </Button>
                </div>
                
                {!activeDemo ? (
                  <div className="text-left space-y-2">
                    <p className="text-sm text-muted-foreground">
                      <strong>Demo Preview:</strong> "Hello! I'm excited to learn about your experience with product management. Can you tell me about your background and what interests you about this Product Manager position?"
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Click "Start Demo" to experience our AI interviewer live!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg">
                      {conversation.status === 'connected' && conversation.isSpeaking && (
                        <div className="flex items-center gap-3">
                          <Volume2 className="h-5 w-5 text-primary animate-pulse" />
                          <span className="text-sm font-medium">AI Speaking...</span>
                        </div>
                      )}
                      {conversation.status === 'connected' && !conversation.isSpeaking && (
                        <div className="flex items-center gap-3">
                          <Mic className="h-5 w-5 text-red-500 animate-pulse" />
                          <span className="text-sm font-medium">Listening for your response...</span>
                        </div>
                      )}
                      {conversation.status !== 'connected' && (
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-sm text-muted-foreground">Connecting to AI interviewer...</span>
                        </div>
                      )}
                    </div>
                    
                    {demoMessages.length > 0 && (
                      <div className="max-h-32 overflow-y-auto space-y-2">
                        {demoMessages.slice(-3).map((message, index) => (
                          <div key={index} className={`text-xs p-2 rounded ${message.type === 'user' ? 'bg-primary/10 ml-4' : 'bg-accent/50 mr-4'}`}>
                            <span className="font-medium">{message.type === 'user' ? 'You:' : 'AI:'}</span> {message.content}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Enhanced Search Bar */}
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-2xl border-0 bg-background/95 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Job title, keywords, or company"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="pl-10 h-14 text-base border-border/50 focus:border-primary"
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <div className="flex-1 relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="City, state, or remote"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="pl-10 h-14 text-base border-border/50 focus:border-primary"
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <Button 
                  onClick={handleSearch}
                  size="lg" 
                  className="h-14 px-8 text-base font-medium bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                >
                  Start AI Interview
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </div>
              
              {/* Voice Alternative */}
              <div className="mt-4 pt-4 border-t border-border/50">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    Prefer to search by voice?
                  </p>
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = 'tel:+14782427759'}
                    className="text-sm"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call 1-478-AI-APPLY
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};