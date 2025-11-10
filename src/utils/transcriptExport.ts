import jsPDF from 'jspdf';

export interface TranscriptMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  timestamp: Date;
}

/**
 * Export transcript as plain text file
 */
export const exportTranscriptAsText = (transcript: TranscriptMessage[]) => {
  if (transcript.length === 0) {
    alert('No transcript to export');
    return;
  }

  const header = `AI Career Assistant Conversation\nExported: ${new Date().toLocaleString()}\n${'='.repeat(60)}\n\n`;
  
  const content = transcript
    .map(msg => {
      const time = msg.timestamp.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      const speaker = msg.role === 'user' ? 'You' : 'AI Assistant';
      return `[${time}] ${speaker}:\n${msg.text}\n`;
    })
    .join('\n');

  const fullText = header + content;
  
  const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `conversation-${Date.now()}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Export transcript as PDF file
 */
export const exportTranscriptAsPDF = (transcript: TranscriptMessage[]) => {
  if (transcript.length === 0) {
    alert('No transcript to export');
    return;
  }

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const lineHeight = 7;
  const maxWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper function to add new page if needed
  const checkNewPage = (requiredHeight: number) => {
    if (yPosition + requiredHeight > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  // Header
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('AI Career Assistant Conversation', margin, yPosition);
  yPosition += lineHeight + 2;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Exported: ${new Date().toLocaleString()}`, margin, yPosition);
  yPosition += lineHeight + 5;

  // Draw separator line
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  // Process each message
  transcript.forEach((msg, index) => {
    const time = msg.timestamp.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
    const speaker = msg.role === 'user' ? 'You' : 'AI Assistant';

    // Speaker and timestamp
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    
    // Use different colors for user vs AI
    if (msg.role === 'user') {
      doc.setTextColor(37, 99, 235); // Blue for user
    } else {
      doc.setTextColor(22, 163, 74); // Green for AI
    }

    checkNewPage(lineHeight * 3);
    doc.text(`[${time}] ${speaker}:`, margin, yPosition);
    yPosition += lineHeight;

    // Message text
    doc.setTextColor(0, 0, 0); // Black for message text
    doc.setFont('helvetica', 'normal');
    
    // Split text into lines that fit the page width
    const textLines = doc.splitTextToSize(msg.text, maxWidth);
    
    textLines.forEach((line: string) => {
      checkNewPage(lineHeight);
      doc.text(line, margin, yPosition);
      yPosition += lineHeight;
    });

    // Add spacing between messages
    yPosition += 5;

    // Add separator line between messages (except for last one)
    if (index < transcript.length - 1) {
      checkNewPage(3);
      doc.setDrawColor(230, 230, 230);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 8;
    }
  });

  // Save the PDF
  doc.save(`conversation-${Date.now()}.pdf`);
};
