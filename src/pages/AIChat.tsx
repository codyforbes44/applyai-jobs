import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, MessageSquare, Bot, User, Volume2, VolumeX, Copy, ExternalLink } from "lucide-react";
import { useDemo } from "@/hooks/useDemo";
import Layout from "@/components/Layout";

const AIChat = () => {
  const { 
    activeDemo, 
    demoJobData, 
    demoMessages, 
    conversation, 
    startDemo, 
    endDemo 
  } = useDemo();
  
  const [isMuted, setIsMuted] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);
  const [isEmbedded, setIsEmbedded] = useState(false);

  // Detect if running in an iframe (embedded mode)
  useEffect(() => {
    const checkIfEmbedded = () => {
      try {
        return window.self !== window.top;
      } catch (e) {
        return true; // If we can't access window.top, we're likely in an iframe
      }
    };
    
    setIsEmbedded(checkIfEmbedded());
  }, []);

  const embedCode = `<iframe 
  src="${window.location.origin}/ai-chat" 
  width="100%" 
  height="600" 
  frameborder="0" 
  title="AIApply AI Chat">
</iframe>`;

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setEmbedCopied(true);
      setTimeout(() => setEmbedCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy embed code:', err);
    }
  };

  const handleVolumeToggle = () => {
    const newVolume = isMuted ? 1 : 0;
    conversation.setVolume({ volume: newVolume });
    setIsMuted(!isMuted);
  };

  // Embedded layout for iframe usage
  if (isEmbedded) {
    return (
      <div className="h-full bg-gradient-to-br from-background via-background to-muted/20">
        <div className="p-4 h-full">
          <Card className="h-full flex flex-col">
            <CardHeader className="flex-shrink-0 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-primary" />
                  AIApply ∴ AI Chat
                </CardTitle>
                <div className="flex items-center gap-2">
                  {activeDemo && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleVolumeToggle}
                      className="gap-2"
                    >
                      {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      {isMuted ? 'Unmute' : 'Mute'}
                    </Button>
                  )}
                  <Badge variant={activeDemo ? "default" : "secondary"}>
                    {activeDemo ? "Connected" : "Disconnected"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 flex flex-col">
              {/* Messages Area */}
              <ScrollArea className="flex-1 mb-4 p-4 border rounded-lg bg-muted/5">
                {demoMessages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <div className="text-center">
                      <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Start a conversation to see messages here</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {demoMessages.map((message, index) => (
                      <div
                        key={index}
                        className={`flex gap-3 ${
                          message.type === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`flex gap-2 max-w-[80%] ${
                            message.type === 'user' ? 'flex-row-reverse' : 'flex-row'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            message.type === 'user' 
                              ? 'bg-primary text-primary-foreground' 
                              : 'bg-muted'
                          }`}>
                            {message.type === 'user' ? (
                              <User className="h-4 w-4" />
                            ) : (
                              <Bot className="h-4 w-4" />
                            )}
                          </div>
                          <div
                            className={`p-3 rounded-lg ${
                              message.type === 'user'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <p className="text-xs opacity-70 mt-1">
                              {new Date(message.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>

              {/* Controls */}
              <div className="flex justify-center">
                {!activeDemo ? (
                  <Button
                    onClick={startDemo}
                    size="lg"
                    className="gap-2"
                    disabled={!demoJobData}
                  >
                    <Mic className="h-5 w-5" />
                    Start AI Conversation
                  </Button>
                ) : (
                  <Button
                    onClick={endDemo}
                    variant="destructive"
                    size="lg"
                    className="gap-2"
                  >
                    <MicOff className="h-5 w-5" />
                    End Conversation
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Full layout for non-embedded usage
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
              AIApply ∴ AI Chat
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Experience our AI-powered conversation assistant. Start a voice conversation to see how our AI technology works.
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chat Interface */}
            <div className="lg:col-span-2">
              <Card className="h-[600px] flex flex-col">
                <CardHeader className="flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Bot className="h-5 w-5 text-primary" />
                      AI Conversation
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {activeDemo && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleVolumeToggle}
                          className="gap-2"
                        >
                          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          {isMuted ? 'Unmute' : 'Mute'}
                        </Button>
                      )}
                      <Badge variant={activeDemo ? "default" : "secondary"}>
                        {activeDemo ? "Connected" : "Disconnected"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="flex-1 flex flex-col">
                  {/* Messages Area */}
                  <ScrollArea className="flex-1 mb-4 p-4 border rounded-lg bg-muted/5">
                    {demoMessages.length === 0 ? (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        <div className="text-center">
                          <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>Start a conversation to see messages here</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {demoMessages.map((message, index) => (
                          <div
                            key={index}
                            className={`flex gap-3 ${
                              message.type === 'user' ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <div
                              className={`flex gap-2 max-w-[80%] ${
                                message.type === 'user' ? 'flex-row-reverse' : 'flex-row'
                              }`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                message.type === 'user' 
                                  ? 'bg-primary text-primary-foreground' 
                                  : 'bg-muted'
                              }`}>
                                {message.type === 'user' ? (
                                  <User className="h-4 w-4" />
                                ) : (
                                  <Bot className="h-4 w-4" />
                                )}
                              </div>
                              <div
                                className={`p-3 rounded-lg ${
                                  message.type === 'user'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted'
                                }`}
                              >
                                <p className="text-sm">{message.content}</p>
                                <p className="text-xs opacity-70 mt-1">
                                  {new Date(message.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>

                  {/* Controls */}
                  <div className="flex justify-center">
                    {!activeDemo ? (
                      <Button
                        onClick={startDemo}
                        size="lg"
                        className="gap-2"
                        disabled={!demoJobData}
                      >
                        <Mic className="h-5 w-5" />
                        Start AI Conversation
                      </Button>
                    ) : (
                      <Button
                        onClick={endDemo}
                        variant="destructive"
                        size="lg"
                        className="gap-2"
                      >
                        <MicOff className="h-5 w-5" />
                        End Conversation
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Embed Section */}
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ExternalLink className="h-5 w-5 text-primary" />
                    Embed on Your Website
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Copy the code below to embed the AIApply ∴ AI Chat window on your website:
                  </p>
                  
                  <div className="relative">
                    <pre className="bg-muted p-3 rounded-lg text-xs overflow-x-auto border">
                      <code>{embedCode}</code>
                    </pre>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopyEmbed}
                      className="absolute top-2 right-2 gap-1"
                    >
                      <Copy className="h-3 w-3" />
                      {embedCopied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>• Responsive design adapts to your website</p>
                    <p>• No setup required - just paste the code</p>
                    <p>• Works on any HTML website or platform</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Info Panel */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">How It Works</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary">1</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">Voice Activation</p>
                      <p className="text-xs text-muted-foreground">Click start to begin voice conversation</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary">2</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">AI Conversation</p>
                      <p className="text-xs text-muted-foreground">Speak naturally with our AI assistant</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary">3</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">Real-time Response</p>
                      <p className="text-xs text-muted-foreground">Get instant AI responses and feedback</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Features</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span className="text-sm">Natural voice conversations</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span className="text-sm">Real-time AI responses</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span className="text-sm">Professional conversation flow</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span className="text-sm">Advanced AI technology</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {demoJobData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Demo Context</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="font-medium text-sm">{demoJobData.title}</p>
                      <p className="text-xs text-muted-foreground">{demoJobData.company}</p>
                      <Badge variant="outline" className="text-xs">
                        Sample Interview
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AIChat;