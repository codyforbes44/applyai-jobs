import { useState, useEffect, useCallback, useRef, Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mic, X, Minimize2, Download, FileText, History, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { VoiceAgentWidget, type TranscriptMessage } from "./VoiceAgentWidget";
import { exportTranscriptAsText, exportTranscriptAsPDF } from "@/utils/transcriptExport";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Error boundary specifically for voice components to prevent crashes from affecting the page
interface VoiceErrorBoundaryState {
  hasError: boolean;
}

class VoiceErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, VoiceErrorBoundaryState> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): VoiceErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Voice component error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex items-center justify-center p-6 text-center min-h-[200px]">
          <div className="space-y-2">
            <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto" />
            <p className="text-sm text-muted-foreground">
              Voice agent temporarily unavailable
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface FloatingVoiceCTAProps {
  alwaysVisible?: boolean;
  scrollTrigger?: boolean;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
}

export const FloatingVoiceCTA = ({ 
  alwaysVisible = false,
  scrollTrigger = false,
  position = 'bottom-right'
}: FloatingVoiceCTAProps) => {
  const [isVisible, setIsVisible] = useState(alwaysVisible);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [callEnded, setCallEnded] = useState(false);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (alwaysVisible) {
      setIsVisible(true);
      return;
    }

    if (scrollTrigger) {
      // Check if user has previously dismissed
      const dismissed = localStorage.getItem('voice-cta-dismissed');
      if (dismissed) {
        setIsDismissed(true);
        return;
      }

      const handleScroll = () => {
        const scrolled = window.scrollY > 300;
        setIsVisible(scrolled && !isDismissed);
      };

      window.addEventListener('scroll', handleScroll);
      handleScroll(); // Check initial state

      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [alwaysVisible, scrollTrigger, isDismissed]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const handleDismiss = () => {
    setIsVisible(false);
    setIsExpanded(false);
    setIsDismissed(true);
    localStorage.setItem('voice-cta-dismissed', 'true');
  };

  const handleTranscriptUpdate = useCallback((messages: TranscriptMessage[]) => {
    setTranscript(messages);
  }, []);

  const handleConversationId = useCallback((convId: string) => {
    setConversationId(convId);
  }, []);

  const handleCallEnd = useCallback(() => {
    setCallEnded(true);
  }, []);

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
    // Keep transcript when minimizing so user can re-expand to read it
  };

  const handleExportText = () => {
    exportTranscriptAsText(transcript);
  };

  const handleExportPDF = () => {
    exportTranscriptAsPDF(transcript);
  };

  const navigate = useNavigate();
  
  const handleViewHistory = () => {
    navigate('/conversation-history');
  };

  if (!isVisible || isDismissed) return null;

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
  };

  // On mobile, always use bottom-center and full width
  const mobilePosition = 'bottom-4 left-4 right-4';

  return (
    <div 
      className={`fixed z-50 md:${positionClasses[position]} ${mobilePosition}`}
    >
      {!isExpanded ? (
        // Collapsed: Floating button
        <div className="flex items-center gap-2 justify-end">
          <Button
            onClick={handleToggleExpand}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6 py-6 animate-in fade-in slide-in-from-bottom-5 duration-500"
          >
            <Mic className="h-5 w-5 mr-2" />
            <span className="font-semibold">Talk to AI Agent</span>
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDismiss}
            className="rounded-full bg-background hover:bg-muted shadow-md"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        // Expanded: Panel with widget and transcript
        <Card className="w-full md:w-[500px] h-[70vh] md:h-[650px] max-h-[700px] shadow-2xl animate-in slide-in-from-bottom-4 fade-in zoom-in-95 duration-300 flex flex-col">
          <CardHeader className="flex-shrink-0 flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Mic className="h-5 w-5 text-primary" />
                AI Career Assistant
              </CardTitle>
              <CardDescription>
                Live conversation transcript
              </CardDescription>
            </div>
            <div className="flex gap-1">
              {/* View History Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleViewHistory}
                className="h-8 w-8 rounded-full hover:bg-muted"
                title="View conversation history"
              >
                <History className="h-4 w-4" />
              </Button>
              
              {/* Export Dropdown - only show if there's transcript */}
              {transcript.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full hover:bg-muted"
                      title="Export transcript"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleExportText}>
                      <FileText className="h-4 w-4 mr-2" />
                      Export as Text
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleExportPDF}>
                      <Download className="h-4 w-4 mr-2" />
                      Export as PDF
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              
              <Button
                variant="ghost"
                size="icon"
                onClick={handleToggleExpand}
                className="h-8 w-8 rounded-full hover:bg-muted"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDismiss}
                className="h-8 w-8 rounded-full hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden pb-4">
            {/* Transcription Area */}
            <div className="flex-1 min-h-[150px] overflow-y-auto border border-border rounded-lg bg-muted/30 p-4">
              {transcript.length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  <p>Conversation transcript will appear here...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transcript.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div 
                        className={`max-w-[85%] rounded-lg px-4 py-2 ${
                          msg.role === 'user' 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-secondary text-secondary-foreground'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold opacity-80">
                            {msg.role === 'user' ? 'You' : 'AI Assistant'}
                          </span>
                          <span className="text-xs opacity-60">
                            {msg.timestamp.toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={transcriptEndRef} />
                </div>
              )}
            </div>

            {/* Voice Widget with Error Boundary */}
            <div className="flex-shrink-0 h-[280px] md:h-[320px]">
              <VoiceErrorBoundary>
                <VoiceAgentWidget 
                  onTranscriptUpdate={handleTranscriptUpdate}
                  onConversationId={handleConversationId}
                  onEnd={handleCallEnd}
                  showTranscript={false}
                />
              </VoiceErrorBoundary>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
