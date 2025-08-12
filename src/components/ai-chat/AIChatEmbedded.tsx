import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Bot, User, MessageSquare, Send, MessageCircle } from "lucide-react";

interface AIChatEmbeddedProps {
  activeDemo: boolean;
  demoMessages: any[];
  demoJobData: any;
  onStartDemo: () => void;
  onEndDemo: () => void;
}

export default function AIChatEmbedded({
  activeDemo,
  demoMessages,
  demoJobData,
  onStartDemo,
  onEndDemo
}: AIChatEmbeddedProps) {
  const [currentMessage, setCurrentMessage] = useState("");

  const handleSendMessage = () => {
    if (currentMessage.trim() && activeDemo) {
      // Handle sending message in embedded mode
      setCurrentMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  return (
    <div className="h-full bg-gradient-to-br from-background via-background to-muted/20">
      <div className="p-4 h-full">
        <Card className="h-full flex flex-col">
          <CardHeader className="flex-shrink-0 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                AIApply ∴ AI Chat
              </CardTitle>
              <Badge variant={activeDemo ? "default" : "secondary"}>
                {activeDemo ? "Connected" : "Disconnected"}
              </Badge>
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

            {/* Text Input Area */}
            {activeDemo ? (
              <div className="flex gap-2 mb-4">
                <Input
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1"
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!currentMessage.trim()}
                  size="sm"
                  className="gap-2"
                >
                  <Send className="h-4 w-4" />
                  Send
                </Button>
              </div>
            ) : null}

            {/* Controls */}
            <div className="flex justify-center">
              {!activeDemo ? (
                <Button
                  onClick={onStartDemo}
                  size="lg"
                  className="gap-2"
                  disabled={!demoJobData}
                >
                  <MessageCircle className="h-5 w-5" />
                  Start AI Text Chat
                </Button>
              ) : (
                <Button
                  onClick={onEndDemo}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  End Chat
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}