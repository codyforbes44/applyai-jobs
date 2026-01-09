import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Search, Download, FileText, Calendar, Clock, MessageSquare } from 'lucide-react';
import { useConversationHistory } from '@/hooks/useConversationHistory';
import { exportTranscriptAsText, exportTranscriptAsPDF } from '@/utils/transcriptExport';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

export const ConversationHistory = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const { conversations, loading, error } = useConversationHistory({ 
    searchQuery: debouncedSearch 
  });

  // Debounce search
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setTimeout(() => setDebouncedSearch(value), 500);
  };

  const handleExport = (conversationId: string, format: 'text' | 'pdf') => {
    const conversation = conversations.find(c => c.conversation_id === conversationId);
    if (!conversation) return;

    if (format === 'text') {
      exportTranscriptAsText(conversation.transcript);
    } else {
      exportTranscriptAsPDF(conversation.transcript);
    }
  };

  const getConversationDuration = (startedAt: string, endedAt: string | null) => {
    if (!endedAt) return 'In progress';
    
    const start = new Date(startedAt);
    const end = new Date(endedAt);
    const durationMs = end.getTime() - start.getTime();
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);
    
    return `${minutes}m ${seconds}s`;
  };

  if (error) {
    return (
      <Card className="w-full max-w-4xl mx-auto px-4 sm:px-0">
        <CardContent className="pt-6">
          <div className="text-center text-destructive">
            <p>Error loading conversation history: {error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto px-4 sm:px-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          Conversation History
        </CardTitle>
        <CardDescription>
          View and search your past voice conversations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Conversations List */}
        <ScrollArea className="h-[600px] w-full rounded-md border">
          {loading ? (
            <div className="p-4 space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex items-center justify-center h-full p-8">
              <div className="text-center space-y-2">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">
                  {searchQuery ? 'No conversations found matching your search' : 'No conversation history yet'}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {conversations.map((conversation, index) => (
                <div key={conversation.id}>
                  <Card className="hover:bg-accent/50 transition-colors">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {format(new Date(conversation.started_at), 'PPP')}
                            </span>
                            <Clock className="h-3 w-3 ml-2" />
                            <span>
                              {format(new Date(conversation.started_at), 'p')}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Duration: {getConversationDuration(conversation.started_at, conversation.ended_at)}</span>
                            <span>Messages: {conversation.transcript.length}</span>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Download className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleExport(conversation.conversation_id, 'text')}>
                              <FileText className="h-4 w-4 mr-2" />
                              Export as Text
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleExport(conversation.conversation_id, 'pdf')}>
                              <Download className="h-4 w-4 mr-2" />
                              Export as PDF
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[200px] w-full rounded-md border bg-muted/30 p-3">
                        <div className="space-y-2">
                          {conversation.transcript.map((msg) => (
                            <div
                              key={msg.id}
                              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                                  msg.role === 'user'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-secondary text-secondary-foreground'
                                }`}
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-xs font-semibold opacity-80">
                                    {msg.role === 'user' ? 'You' : 'AI'}
                                  </span>
                                  <span className="text-xs opacity-60">
                                    {format(msg.timestamp, 'p')}
                                  </span>
                                </div>
                                <p className="leading-relaxed">{msg.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                  {index < conversations.length - 1 && <Separator className="my-4" />}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
