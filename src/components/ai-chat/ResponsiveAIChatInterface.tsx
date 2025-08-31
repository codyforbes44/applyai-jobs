
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard, ResponsiveButton } from "@/components/ui/responsive-components";
import { TouchFriendly, Swipeable } from "@/components/ui/mobile-components";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Mic, MicOff, Bot, User, Volume2, VolumeX, MessageSquare } from "lucide-react";

interface ResponsiveAIChatInterfaceProps {
  activeDemo: boolean;
  demoMessages: any[];
  demoJobData: any;
  isMuted: boolean;
  onVolumeToggle: () => void;
  onStartDemo: () => void;
  onEndDemo: () => void;
}

export default function ResponsiveAIChatInterface({
  activeDemo,
  demoMessages,
  demoJobData,
  isMuted,
  onVolumeToggle,
  onStartDemo,
  onEndDemo
}: ResponsiveAIChatInterfaceProps) {
  return (
    <ResponsiveCard 
      className="h-[500px] sm:h-[600px] lg:h-[700px] flex flex-col"
      hover={false}
    >
      {/* Header */}
      <div className="flex-shrink-0 p-4 sm:p-6 border-b">
        <ResponsiveStack
          direction={{ mobile: 'row' }}
          justify="between"
          align="center"
        >
          <ResponsiveStack
            direction={{ mobile: 'row' }}
            gap="sm"
            align="center"
          >
            <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <ResponsiveText
              size={{ mobile: 'lg', tabletPortrait: 'xl' }}
              weight="semibold"
              className="text-foreground"
            >
              AI Conversation
            </ResponsiveText>
          </ResponsiveStack>
          
          <ResponsiveStack
            direction={{ mobile: 'row' }}
            gap="sm"
            align="center"
          >
            {activeDemo && (
              <TouchFriendly>
                <ResponsiveButton
                  variant="outline"
                  size={{ mobile: "sm" }}
                  fullWidth={{ mobile: false }}
                  onClick={onVolumeToggle}
                  className="gap-2"
                >
                  {isMuted ? <VolumeX className="h-3 w-3 sm:h-4 sm:w-4" /> : <Volume2 className="h-3 w-3 sm:h-4 sm:w-4" />}
                  <span className="hidden sm:inline">
                    {isMuted ? 'Unmute' : 'Mute'}
                  </span>
                </ResponsiveButton>
              </TouchFriendly>
            )}
            <Badge variant={activeDemo ? "default" : "secondary"}>
              {activeDemo ? "Connected" : "Disconnected"}
            </Badge>
          </ResponsiveStack>
        </ResponsiveStack>
      </div>
      
      {/* Messages Area */}
      <div className="flex-1 flex flex-col min-h-0">
        <Swipeable
          onSwipeLeft={() => console.log('Swipe left for menu')}
          onSwipeRight={() => console.log('Swipe right for options')}
          className="flex-1"
        >
          <ScrollArea className="flex-1 p-4 sm:p-6">
            {demoMessages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <ResponsiveStack
                  direction={{ mobile: 'col' }}
                  gap="md"
                  align="center"
                >
                  <MessageSquare className="h-8 w-8 sm:h-12 sm:w-12 opacity-50" />
                  <ResponsiveText
                    size={{ mobile: 'sm', tabletPortrait: 'base' }}
                    align={{ mobile: 'center' }}
                  >
                    Start a conversation to see messages here
                  </ResponsiveText>
                </ResponsiveStack>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                {demoMessages.map((message, index) => (
                  <TouchFriendly key={index}>
                    <ResponsiveStack
                      direction={{ mobile: 'row' }}
                      gap="sm"
                      justify={message.type === 'user' ? 'end' : 'start'}
                    >
                      <ResponsiveStack
                        direction={{ mobile: 'row' }}
                        gap="sm"
                        className={`max-w-[85%] sm:max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : ''}`}
                      >
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                          message.type === 'user' 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-muted'
                        }`}>
                          {message.type === 'user' ? (
                            <User className="h-3 w-3 sm:h-4 sm:w-4" />
                          ) : (
                            <Bot className="h-3 w-3 sm:h-4 sm:w-4" />
                          )}
                        </div>
                        <div
                          className={`p-3 sm:p-4 rounded-lg ${
                            message.type === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          <ResponsiveText
                            size={{ mobile: 'sm', tabletPortrait: 'base' }}
                            className={message.type === 'user' ? 'text-primary-foreground' : 'text-foreground'}
                          >
                            {message.content}
                          </ResponsiveText>
                          <ResponsiveText
                            size={{ mobile: 'xs' }}
                            className="opacity-70 mt-1"
                          >
                            {new Date(message.timestamp).toLocaleTimeString()}
                          </ResponsiveText>
                        </div>
                      </ResponsiveStack>
                    </ResponsiveStack>
                  </TouchFriendly>
                ))}
              </div>
            )}
          </ScrollArea>
        </Swipeable>

        {/* Controls */}
        <div className="flex-shrink-0 p-4 sm:p-6 border-t">
          <ResponsiveStack
            direction={{ mobile: 'row' }}
            justify="center"
          >
            <TouchFriendly>
              {!activeDemo ? (
                <ResponsiveButton
                  size={{ mobile: "default", tabletPortrait: "lg" }}
                  fullWidth={{ mobile: true, tabletPortrait: false }}
                  onClick={onStartDemo}
                  disabled={!demoJobData}
                  className="gap-2"
                >
                  <Mic className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="text-sm sm:text-base">
                    Start AI Conversation
                  </span>
                </ResponsiveButton>
              ) : (
                <ResponsiveButton
                  variant="destructive"
                  size={{ mobile: "default", tabletPortrait: "lg" }}
                  fullWidth={{ mobile: true, tabletPortrait: false }}
                  onClick={onEndDemo}
                  className="gap-2"
                >
                  <MicOff className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="text-sm sm:text-base">
                    End Conversation
                  </span>
                </ResponsiveButton>
              )}
            </TouchFriendly>
          </ResponsiveStack>
        </div>
      </div>
    </ResponsiveCard>
  );
}
