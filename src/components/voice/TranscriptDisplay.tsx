import React, { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Loader2, MessageSquare } from 'lucide-react';

export interface TranscriptMessage {
  id?: string;
  role: 'user' | 'agent';
  text: string;
  timestamp?: Date;
  isPartial?: boolean;
}

interface TranscriptDisplayProps {
  messages: TranscriptMessage[];
  maxHeight?: string;
  showTimestamps?: boolean;
  showSpeakerLabels?: boolean;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}

const TranscriptDisplay: React.FC<TranscriptDisplayProps> = ({
  messages,
  maxHeight = '200px',
  showTimestamps = false,
  showSpeakerLabels = true,
  isLoading = false,
  emptyMessage = 'Conversation will appear here...',
  className,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const formatTimestamp = (date?: Date) => {
    if (!date) return '';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (messages.length === 0 && !isLoading) {
    return (
      <div 
        className={cn(
          "flex flex-col items-center justify-center text-muted-foreground bg-muted/30 rounded-lg p-4",
          className
        )}
        style={{ minHeight: maxHeight }}
      >
        <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
        <p className="text-sm text-center">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ScrollArea 
      ref={scrollAreaRef}
      className={cn("bg-muted/30 rounded-lg p-3", className)}
      style={{ maxHeight }}
    >
      <div className="space-y-3">
        {messages.map((message, index) => (
          <div
            key={message.id || `msg-${index}`}
            className={cn(
              "flex flex-col gap-1",
              message.role === 'user' ? 'items-end' : 'items-start'
            )}
          >
            {showSpeakerLabels && (
              <span className="text-xs text-muted-foreground font-medium">
                {message.role === 'user' ? 'You' : 'AI Assistant'}
              </span>
            )}
            <div
              className={cn(
                "px-3 py-2 rounded-lg max-w-[85%] text-sm",
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background border border-border',
                message.isPartial && 'opacity-70'
              )}
            >
              <p className="whitespace-pre-wrap break-words">
                {message.text}
                {message.isPartial && (
                  <span className="inline-flex ml-1">
                    <span className="animate-pulse">...</span>
                  </span>
                )}
              </p>
            </div>
            {showTimestamps && message.timestamp && (
              <span className="text-xs text-muted-foreground">
                {formatTimestamp(message.timestamp)}
              </span>
            )}
          </div>
        ))}
        
        {isLoading && messages.length === 0 && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            <span className="ml-2 text-sm text-muted-foreground">Connecting...</span>
          </div>
        )}
        
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
};

export default TranscriptDisplay;
export type { TranscriptMessage as TranscriptDisplayMessage };
