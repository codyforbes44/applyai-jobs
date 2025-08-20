import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Mic, Bot, Download, Copy, User, Search, BarChart3, Heart, Frown, Smile, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { TranscriptEntry, SentimentAnalysis } from '@/types/transcription';
import { transcriptUtils } from '@/utils/transcriptionCache';

interface LiveTranscriptionProps {
  isActive: boolean;
  onTranscriptUpdate?: (entries: TranscriptEntry[]) => void;
  className?: string;
  initialEntries?: TranscriptEntry[];
  transcriptEntries?: TranscriptEntry[];
  showAnalytics?: boolean;
  enableSearch?: boolean;
  showSentiment?: boolean;
  showSpeakerInfo?: boolean;
}

export const LiveTranscription: React.FC<LiveTranscriptionProps> = ({
  isActive,
  onTranscriptUpdate,
  className = '',
  initialEntries = [],
  transcriptEntries: externalTranscriptEntries,
  showAnalytics = false,
  enableSearch = false,
  showSentiment = true,
  showSpeakerInfo = true
}) => {
  const { toast } = useToast();
  const [transcriptEntries, setTranscriptEntries] = useState<TranscriptEntry[]>(initialEntries);
  const [isListening, setIsListening] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showStats, setShowStats] = useState(false);

  // Use external transcript entries if provided
  useEffect(() => {
    if (externalTranscriptEntries) {
      setTranscriptEntries(externalTranscriptEntries);
    }
  }, [externalTranscriptEntries]);

  // Add transcript entry
  const addTranscriptEntry = (speaker: 'user' | 'ai', text: string, isPartial = false) => {
    const newEntry: TranscriptEntry = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      speaker,
      text,
      isPartial
    };

    setTranscriptEntries(prev => {
      // If this is a partial update for the same speaker, replace the last partial entry
      if (isPartial && prev.length > 0 && prev[prev.length - 1].speaker === speaker && prev[prev.length - 1].isPartial) {
        const updated = [...prev.slice(0, -1), newEntry];
        onTranscriptUpdate?.(updated);
        return updated;
      }
      
      // Add new entry
      const updated = [...prev, newEntry];
      onTranscriptUpdate?.(updated);
      return updated;
    });
  };

  // Finalize partial transcript (convert to final)
  const finalizePartialTranscript = (speaker: 'user' | 'ai', finalText: string) => {
    setTranscriptEntries(prev => {
      const lastEntry = prev[prev.length - 1];
      if (lastEntry && lastEntry.speaker === speaker && lastEntry.isPartial) {
        const updated = [
          ...prev.slice(0, -1),
          { ...lastEntry, text: finalText, isPartial: false }
        ];
        onTranscriptUpdate?.(updated);
        return updated;
      }
      
      // If no partial to finalize, add as new entry
      const newEntry: TranscriptEntry = {
        id: `${Date.now()}-${Math.random()}`,
        timestamp: new Date(),
        speaker,
        text: finalText,
        isPartial: false
      };
      const updated = [...prev, newEntry];
      onTranscriptUpdate?.(updated);
      return updated;
    });
  };

  // No longer using global window functions - using props instead

  // Clear transcripts when session ends - but keep them available for completion
  useEffect(() => {
    if (!isActive) {
      setIsListening(false);
      // Don't automatically clear transcripts - preserve for completion screen
    }
  }, [isActive]);

  const clearTranscripts = () => {
    setTranscriptEntries([]);
    onTranscriptUpdate?.([]);
    toast({
      title: "Transcripts Cleared",
      description: "All transcription data has been cleared.",
    });
  };

  // Filter entries based on search query
  const filteredEntries = searchQuery.trim() 
    ? transcriptEntries.filter(entry => 
        entry.text.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : transcriptEntries;

  const copyTranscripts = () => {
    const transcriptText = transcriptUtils.exportToText(transcriptEntries);
    navigator.clipboard.writeText(transcriptText);
    toast({
      title: "Copied to Clipboard",
      description: "Full transcript has been copied to your clipboard.",
    });
  };

  const downloadTranscripts = () => {
    const transcriptText = transcriptUtils.exportToText(transcriptEntries);
    const blob = new Blob([transcriptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-transcript-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Download Started",
      description: "Transcript file is being downloaded.",
    });
  };

  const getAnalytics = () => {
    return transcriptUtils.calculateAnalytics(transcriptEntries);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const getSpeakerIcon = (speaker: 'user' | 'ai') => {
    return speaker === 'ai' ? (
      <Bot className="h-4 w-4 text-primary" />
    ) : (
      <User className="h-4 w-4 text-blue-600" />
    );
  };

  const getSpeakerLabel = (speaker: 'user' | 'ai', speakerName?: string) => {
    if (speakerName) return speakerName;
    return speaker === 'ai' ? 'AI Interviewer' : 'Candidate';
  };

  const getSentimentIcon = (sentiment?: SentimentAnalysis) => {
    if (!sentiment) return null;
    
    if (sentiment.label === 'positive') {
      return <Smile className="h-3 w-3 text-success" />;
    } else if (sentiment.label === 'negative') {
      return <Frown className="h-3 w-3 text-destructive" />;
    }
    return null;
  };

  const getSentimentColor = (sentiment?: SentimentAnalysis) => {
    if (!sentiment) return '';
    
    if (sentiment.label === 'positive') {
      return 'text-success';
    } else if (sentiment.label === 'negative') {
      return 'text-destructive';
    }
    return 'text-muted-foreground';
  };

  return (
    <Card className={`shadow-lg ${className} flex flex-col h-full`}>
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Mic className="h-5 w-5" />
              Live Conversation History
            </CardTitle>
            {isActive && (
              <Badge variant="default" className="bg-success animate-pulse">
                ● Recording
              </Badge>
            )}
            {!isActive && transcriptEntries.length === 0 && (
              <Badge variant="secondary">
                Ready to Record
              </Badge>
            )}
            {transcriptEntries.length > 0 && (
              <Badge variant="outline" className="bg-primary/10">
                {transcriptEntries.length} entries
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {showAnalytics && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowStats(!showStats)}
                className="gap-1"
              >
                <BarChart3 className="h-3 w-3" />
              </Button>
            )}
            {transcriptEntries.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyTranscripts}
                  className="gap-1"
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadTranscripts}
                  className="gap-1"
                >
                  <Download className="h-3 w-3" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col min-h-0">
        {/* Search Bar */}
        {enableSearch && transcriptEntries.length > 0 && (
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transcript..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            {searchQuery && (
              <p className="text-xs text-muted-foreground mt-1">
                Found {filteredEntries.length} of {transcriptEntries.length} entries
              </p>
            )}
          </div>
        )}

        {/* Analytics Panel */}
        {showStats && showAnalytics && (
          <div className="mb-4 p-3 bg-accent/20 rounded-lg">
            <h4 className="font-medium mb-2">Conversation Analytics</h4>
            {(() => {
              const stats = getAnalytics();
              return (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <div>Total Entries: {stats.totalEntries}</div>
                    <div>Exchanges: {stats.conversationMetrics.exchanges}</div>
                    <div>Avg Confidence: {(stats.averageConfidence * 100).toFixed(1)}%</div>
                    <div>Interruptions: {stats.conversationMetrics.interruptions}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1">
                      <span>Overall Sentiment:</span>
                      {getSentimentIcon(stats.sentimentAnalytics.overallSentiment)}
                      <span className={getSentimentColor(stats.sentimentAnalytics.overallSentiment)}>
                        {stats.sentimentAnalytics.overallSentiment.label}
                      </span>
                    </div>
                    <div>Identified Speakers: {stats.speakerAnalytics.identifiedSpeakers.length}</div>
                    <div>Speaker Switches: {stats.speakerAnalytics.speakerSwitches}</div>
                    <div>Avg Response Time: {stats.conversationMetrics.averageResponseTime.toFixed(1)}s</div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
        <ScrollArea className="flex-1 w-full pr-4">
          {filteredEntries.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              <div className="text-center">
                <Mic className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="mb-2">🎤 Conversation will appear here</p>
                <p className="text-xs text-muted-foreground">Start speaking to begin transcription</p>
                {isActive && (
                  <div className="text-xs mt-2">
                    <p className="text-success">📡 Recording Active - Listening for speech...</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs text-muted-foreground text-center p-2 bg-accent/20 rounded sticky top-0 z-10">
                💬 {transcriptEntries.filter(e => !e.isPartial).length} completed exchanges • Real-time capture active
                {searchQuery && ` • Showing ${filteredEntries.length} filtered results`}
              </div>
              {filteredEntries.map((entry, index) => (
                <div key={entry.id} className="space-y-2">
                  <div className={`flex gap-3 p-3 rounded-lg transition-all duration-200 ${
                    entry.speaker === 'ai' 
                      ? 'bg-primary/5 border-l-4 border-primary/30 ml-0 mr-4' 
                      : 'bg-blue-50 border-l-4 border-blue-300 ml-4 mr-0'
                  } ${entry.isPartial ? 'opacity-70 animate-pulse' : 'opacity-100'}`}>
                    <div className="flex-shrink-0 mt-1">
                      {getSpeakerIcon(entry.speaker)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-medium">
                            {getSpeakerLabel(entry.speaker, entry.speakerInfo?.name)}
                          </span>
                          {showSpeakerInfo && entry.speakerInfo && entry.speakerInfo.confidence < 0.8 && (
                            <Badge variant="outline" className="text-xs py-0">
                              <Users className="h-2 w-2 mr-1" />
                              {(entry.speakerInfo.confidence * 100).toFixed(0)}%
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(entry.timestamp)}
                        </span>
                        {showSentiment && entry.sentiment && (
                          <div className="flex items-center gap-1">
                            {getSentimentIcon(entry.sentiment)}
                            <span className={`text-xs ${getSentimentColor(entry.sentiment)}`}>
                              {entry.sentiment.label}
                            </span>
                          </div>
                        )}
                        {entry.isPartial && (
                          <Badge variant="outline" className="text-xs py-0 animate-pulse">
                            Speaking...
                          </Badge>
                        )}
                      </div>
                      <p className={`text-sm leading-relaxed ${
                        entry.isPartial ? 'italic opacity-80' : ''
                      }`}>
                        {searchQuery ? (
                          entry.text.split(new RegExp(`(${searchQuery})`, 'gi')).map((part, i) => 
                            part.toLowerCase() === searchQuery.toLowerCase() ? (
                              <mark key={i} className="bg-yellow-200 dark:bg-yellow-800">{part}</mark>
                            ) : part
                          )
                        ) : entry.text}
                      </p>
                      {(entry.confidence !== undefined || entry.sentiment) && (
                        <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                          {entry.confidence !== undefined && (
                            <span>Confidence: {(entry.confidence * 100).toFixed(1)}%</span>
                          )}
                          {entry.sentiment && showSentiment && (
                            <span>
                              Sentiment: {(entry.sentiment.score * 100).toFixed(0)} 
                              ({entry.sentiment.magnitude.toFixed(2)} intensity)
                            </span>
                          )}
                          {entry.metadata?.wordCount && (
                            <span>Words: {entry.metadata.wordCount}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        
        {transcriptEntries.length > 0 && (
          <div className="mt-4 pt-4 border-t flex-shrink-0">
            <div className="text-xs text-muted-foreground text-center">
              {transcriptEntries.filter(e => !e.isPartial).length} completed exchanges • 
              Saved to your knowledge base automatically
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};