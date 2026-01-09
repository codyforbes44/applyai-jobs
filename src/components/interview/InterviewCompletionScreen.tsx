import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Download, FileText, MessageSquare, Star, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { TranscriptEntry } from '@/types/transcription';
import jsPDF from 'jspdf';

interface InterviewCompletionScreenProps {
  jobTitle: string;
  companyName?: string;
  transcriptEntries: TranscriptEntry[];
  interviewResult?: any;
  onClose: () => void;
}

export const InterviewCompletionScreen: React.FC<InterviewCompletionScreenProps> = ({
  jobTitle,
  companyName,
  transcriptEntries,
  interviewResult,
  onClose
}) => {
  const { toast } = useToast();
  const [isGeneratingResume, setIsGeneratingResume] = useState(false);

  const generateResumePDF = async () => {
    setIsGeneratingResume(true);
    
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      // Helper function to add text with line wrapping
      const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize = 12) => {
        doc.setFontSize(fontSize);
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, x, y);
        return y + (lines.length * fontSize * 0.5);
      };

      // Header
      doc.setFontSize(24);
      doc.setFont(undefined, 'bold');
      doc.text('AI-Generated Resume', margin, yPosition);
      yPosition += 15;

      doc.setFontSize(12);
      doc.setFont(undefined, 'normal');
      doc.text(`Based on Interview for: ${jobTitle}`, margin, yPosition);
      yPosition += 8;
      
      if (companyName) {
        doc.text(`Company: ${companyName}`, margin, yPosition);
        yPosition += 8;
      }
      
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, yPosition);
      yPosition += 20;

      // Professional Summary Section
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Professional Summary', margin, yPosition);
      yPosition += 10;

      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      const summaryText = `Candidate interviewed for ${jobTitle} position. During the AI-powered interview process, demonstrated strong communication skills, professional demeanor, and relevant experience. This resume is generated based on the conversational interview transcript and highlights key qualifications mentioned during the discussion.`;
      yPosition = addWrappedText(summaryText, margin, yPosition, pageWidth - 2 * margin, 11);
      yPosition += 15;

      // Key Highlights from Interview
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Interview Highlights', margin, yPosition);
      yPosition += 10;

      const highlights = [
        'Participated in AI-powered voice interview',
        'Demonstrated clear verbal communication skills',
        'Engaged in professional dialogue with AI interviewer',
        'Showed interest in the position and company'
      ];

      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      highlights.forEach(highlight => {
        doc.text(`• ${highlight}`, margin + 5, yPosition);
        yPosition += 7;
      });
      yPosition += 15;

      // Interview Transcript Summary
      if (transcriptEntries.length > 0) {
        doc.setFontSize(16);
        doc.setFont(undefined, 'bold');
        doc.text('Interview Conversation Summary', margin, yPosition);
        yPosition += 10;

        // Count exchanges
        const userEntries = transcriptEntries.filter(e => e.speaker === 'user' && !e.isPartial);
        const aiEntries = transcriptEntries.filter(e => e.speaker === 'ai' && !e.isPartial);

        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        doc.text(`Total conversation exchanges: ${transcriptEntries.filter(e => !e.isPartial).length}`, margin, yPosition);
        yPosition += 7;
        doc.text(`Candidate responses: ${userEntries.length}`, margin, yPosition);
        yPosition += 7;
        doc.text(`Interviewer questions/comments: ${aiEntries.length}`, margin, yPosition);
        yPosition += 15;

        // Sample responses (first few user entries)
        if (userEntries.length > 0) {
          doc.setFontSize(14);
          doc.setFont(undefined, 'bold');
          doc.text('Sample Interview Responses', margin, yPosition);
          yPosition += 10;

          doc.setFontSize(10);
          doc.setFont(undefined, 'normal');
          const sampleEntries = userEntries.slice(0, 3); // First 3 responses
          
          sampleEntries.forEach((entry, index) => {
            if (yPosition > pageHeight - 40) {
              doc.addPage();
              yPosition = margin;
            }
            
            doc.setFont(undefined, 'bold');
            doc.text(`Response ${index + 1}:`, margin, yPosition);
            yPosition += 7;
            
            doc.setFont(undefined, 'normal');
            const responseText = entry.text.length > 200 ? 
              entry.text.substring(0, 200) + '...' : entry.text;
            yPosition = addWrappedText(responseText, margin, yPosition, pageWidth - 2 * margin, 10);
            yPosition += 10;
          });
        }
      }

      // Add new page for full transcript if there's content
      if (transcriptEntries.length > 0) {
        doc.addPage();
        yPosition = margin;

        doc.setFontSize(16);
        doc.setFont(undefined, 'bold');
        doc.text('Complete Interview Transcript', margin, yPosition);
        yPosition += 15;

        doc.setFontSize(9);
        doc.setFont(undefined, 'normal');

        transcriptEntries
          .filter(entry => !entry.isPartial)
          .forEach(entry => {
            if (yPosition > pageHeight - 30) {
              doc.addPage();
              yPosition = margin;
            }

            const timestamp = entry.timestamp.toLocaleTimeString();
            const speaker = entry.speaker === 'ai' ? 'AI Interviewer' : 'Candidate';
            
            doc.setFont(undefined, 'bold');
            doc.text(`[${timestamp}] ${speaker}:`, margin, yPosition);
            yPosition += 5;
            
            doc.setFont(undefined, 'normal');
            yPosition = addWrappedText(entry.text, margin, yPosition, pageWidth - 2 * margin, 9);
            yPosition += 8;
          });
      }

      // Save the PDF
      const filename = `resume-${jobTitle.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${new Date().toISOString().slice(0, 10)}.pdf`;
      doc.save(filename);

      toast({
        title: "Resume Generated!",
        description: "Your AI-generated resume has been downloaded successfully.",
      });

    } catch (error) {
      console.error('Error generating resume:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate resume PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingResume(false);
    }
  };

  const downloadTranscript = () => {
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
      title: "Transcript Downloaded",
      description: "Interview transcript has been saved to your device.",
    });
  };

  const completedExchanges = transcriptEntries.filter(e => !e.isPartial).length;
  const userResponses = transcriptEntries.filter(e => e.speaker === 'user' && !e.isPartial).length;

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <Card className="bg-gradient-to-r from-success/10 to-success/5 border-success/20">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <CheckCircle className="h-8 w-8 text-success" />
            <CardTitle className="text-2xl text-success">Interview Completed!</CardTitle>
          </div>
          <CardDescription className="text-lg">
            Great job on completing your AI voice interview for <strong>{jobTitle}</strong>
            {companyName && <span> at <strong>{companyName}</strong></span>}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Interview Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Exchanges</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{completedExchanges}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Your Responses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-blue-600" />
              <span className="text-2xl font-bold">{userResponses}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Interview Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-success" />
              <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                AI Voice Interview
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Download Your Materials
          </CardTitle>
          <CardDescription>
            Get your interview materials and AI-generated resume based on your responses
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={generateResumePDF}
              disabled={isGeneratingResume}
              size="lg"
              className="h-14 gap-3"
            >
              <FileText className="h-5 w-5" />
              {isGeneratingResume ? 'Generating Resume...' : 'Generate Resume PDF'}
            </Button>

            <Button
              onClick={downloadTranscript}
              variant="outline"
              size="lg"
              className="h-14 gap-3"
            >
              <MessageSquare className="h-5 w-5" />
              Download Transcript
            </Button>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h4 className="font-semibold mb-2">What's Next?</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Your interview transcript has been automatically saved to your knowledge base</li>
              <li>• Generate a customized resume based on your interview responses</li>
              <li>• Review your transcript to prepare for future interviews</li>
              <li>• Use the generated materials for job applications</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Close Button */}
      <div className="flex justify-center">
        <Button onClick={onClose} variant="outline" size="lg">
          Close Interview
        </Button>
      </div>
    </div>
  );
};