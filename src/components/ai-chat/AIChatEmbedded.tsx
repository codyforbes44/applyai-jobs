import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Bot, User, Volume2, VolumeX, MessageSquare } from "lucide-react";

interface AIChatEmbeddedProps {
  activeDemo: boolean;
  demoMessages: any[];
  demoJobData: any;
  isMuted: boolean;
  onVolumeToggle: () => void;
  onStartDemo: () => void;
  onEndDemo: () => void;
}

export default function AIChatEmbedded({
  activeDemo,
  demoMessages,
  demoJobData,
  isMuted,
  onVolumeToggle,
  onStartDemo,
  onEndDemo
}: AIChatEmbeddedProps) {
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
                    onClick={onVolumeToggle}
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
                  onClick={onStartDemo}
                  size="lg"
                  className="gap-2"
                  disabled={!demoJobData}
                >
                  <Mic className="h-5 w-5" />
                  Start AI Conversation
                </Button>
              ) : (
                <Button
                  onClick={onEndDemo}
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