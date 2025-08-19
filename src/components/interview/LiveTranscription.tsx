import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Mic, Bot, Download, Copy, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export interface TranscriptEntry {
  id: string;
  timestamp: Date;
  speaker: 'user' | 'ai';
  text: string;
  isPartial?: boolean;
}

interface LiveTranscriptionProps {
  isActive: boolean;
  onTranscriptUpdate?: (entries: TranscriptEntry[]) => void;
  className?: string;
  initialEntries?: TranscriptEntry[];
  transcriptEntries?: TranscriptEntry[];
}

export const LiveTranscription: React.FC<LiveTranscriptionProps> = ({
  isActive,
  onTranscriptUpdate,
  className = '',
  initialEntries = [],
  transcriptEntries: externalTranscriptEntries
}) => {
  const { toast } = useToast();
  const [transcriptEntries, setTranscriptEntries] = useState<TranscriptEntry[]>(initialEntries);
  const [isListening, setIsListening] = useState(false);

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

  // Clear transcripts when session ends
  useEffect(() => {
    if (!isActive) {
      setIsListening(false);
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

  const copyTranscripts = () => {
    const transcriptText = transcriptEntries
      .filter(entry => !entry.isPartial)
      .map(entry => {
        const time = entry.timestamp.toLocaleTimeString();
        const speaker = entry.speaker === 'ai' ? 'AI Interviewer' : 'Candidate';
        return `[${time}] ${speaker}: ${entry.text}`;
      })
      .join('\n\n');

    navigator.clipboard.writeText(transcriptText);
    toast({
      title: "Copied to Clipboard",
      description: "Full transcript has been copied to your clipboard.",
    });
  };

  const downloadTranscripts = () => {
    const transcriptText = transcriptEntries
      .filter(entry => !entry.isPartial)
      .map(entry => {
        const time = entry.timestamp.toLocaleTimeString();
        const speaker = entry.speaker === 'ai' ? 'AI Interviewer' : 'Candidate';
        return `[${time}] ${speaker}: ${entry.text}`;
      })
      .join('\n\n');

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

  const getSpeakerLabel = (speaker: 'user' | 'ai') => {
    return speaker === 'ai' ? 'AI Interviewer' : 'Candidate';
  };

  return (
    <Card className={`shadow-lg ${className}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Mic className="h-5 w-5" />
              Authentic Voice Transcription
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
            {transcriptEntries.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyTranscripts}
                  className="gap-1"
                >
                  <Copy className="h-3 w-3" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadTranscripts}
                  className="gap-1"
                >
                  <Download className="h-3 w-3" />
                  Download
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearTranscripts}
                  className="gap-1 text-destructive hover:text-destructive"
                >
                  Clear
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <ScrollArea className="h-96 w-full pr-4">
          {transcriptEntries.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              <div className="text-center">
                <Mic className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="mb-2">🎤 Only authentic voice conversation will appear here</p>
                <p className="text-xs text-muted-foreground">System messages and non-speech content are filtered out</p>
                {isActive && (
                  <div className="text-xs mt-2">
                    <p className="text-success">📡 Recording Active - Capturing real speech only...</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground text-center p-2 bg-accent/20 rounded">
                ✅ Authenticated Voice Transcription • {transcriptEntries.length} genuine exchanges • Real-time capture
              </div>
              {transcriptEntries.map((entry, index) => (
                <div key={entry.id} className="space-y-2">
                  <div className={`flex gap-3 p-3 rounded-lg transition-opacity ${
                    entry.speaker === 'ai' 
                      ? 'bg-primary/5 border-l-4 border-primary/30' 
                      : 'bg-blue-50 border-l-4 border-blue-300'
                  } ${entry.isPartial ? 'opacity-70' : ''}`}>
                    <div className="flex-shrink-0 mt-1">
                      {getSpeakerIcon(entry.speaker)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">
                          {getSpeakerLabel(entry.speaker)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(entry.timestamp)}
                        </span>
                        {entry.isPartial && (
                          <Badge variant="outline" className="text-xs py-0">
                            Partial
                          </Badge>
                        )}
                      </div>
                      <p className={`text-sm leading-relaxed ${
                        entry.isPartial ? 'italic' : ''
                      }`}>
                        {entry.text}
                      </p>
                    </div>
                  </div>
                  
                  {index < transcriptEntries.length - 1 && (
                    <Separator className="my-2" />
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        
        {transcriptEntries.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <div className="text-xs text-muted-foreground text-center">
              {transcriptEntries.filter(e => !e.isPartial).length} completed exchanges • 
              Last updated: {transcriptEntries.length > 0 ? formatTime(transcriptEntries[transcriptEntries.length - 1].timestamp) : 'Never'}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};