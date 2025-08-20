import { SpeakerInfo } from '@/types/transcription';

// Simple speaker recognition based on patterns and context
// In production, you'd use voice biometrics or more sophisticated analysis
class SpeakerRecognition {
  private knownSpeakers: Map<string, SpeakerInfo> = new Map();
  private speakerCounter = 0;

  // Analyze text patterns to identify potential speaker characteristics
  identifySpeaker(text: string, currentSpeaker: 'user' | 'ai', previousEntries: Array<{ speaker: 'user' | 'ai'; text: string }>): SpeakerInfo {
    // For AI responses, always return consistent AI speaker info
    if (currentSpeaker === 'ai') {
      const aiSpeakerId = 'ai-interviewer';
      if (!this.knownSpeakers.has(aiSpeakerId)) {
        this.knownSpeakers.set(aiSpeakerId, {
          id: aiSpeakerId,
          name: 'AI Interviewer',
          confidence: 1.0
        });
      }
      return this.knownSpeakers.get(aiSpeakerId)!;
    }

    // For user responses, try to identify unique speaking patterns
    const speakerId = this.analyzeSpeakingPattern(text, previousEntries);
    
    if (!this.knownSpeakers.has(speakerId)) {
      this.speakerCounter++;
      this.knownSpeakers.set(speakerId, {
        id: speakerId,
        name: speakerId === 'user-primary' ? 'Candidate' : `Speaker ${this.speakerCounter}`,
        confidence: 0.7
      });
    }

    return this.knownSpeakers.get(speakerId)!;
  }

  private analyzeSpeakingPattern(text: string, previousEntries: Array<{ speaker: 'user' | 'ai'; text: string }>): string {
    // Simple pattern analysis - in production, use voice biometrics
    const textLength = text.length;
    const wordCount = text.split(/\s+/).length;
    const avgWordLength = textLength / wordCount;
    
    // Analyze speaking style indicators
    const hasQuestions = text.includes('?');
    const hasExclamations = text.includes('!');
    const hasUncertainty = /\b(um|uh|like|you know|I think|maybe|perhaps)\b/i.test(text);
    const hasFormalLanguage = /\b(furthermore|therefore|however|moreover|nevertheless)\b/i.test(text);
    
    // Create a simple fingerprint
    const fingerprint = {
      avgWordLength: Math.round(avgWordLength * 10) / 10,
      hasQuestions,
      hasExclamations,
      hasUncertainty,
      hasFormalLanguage,
      wordCount: Math.floor(wordCount / 5) * 5 // Round to nearest 5
    };

    // For now, assume primary user unless we detect significant pattern differences
    // In production, you'd compare against known voice patterns
    return 'user-primary';
  }

  // Get all identified speakers
  getAllSpeakers(): SpeakerInfo[] {
    return Array.from(this.knownSpeakers.values());
  }

  // Reset speaker recognition (for new conversations)
  reset(): void {
    this.knownSpeakers.clear();
    this.speakerCounter = 0;
  }

  // Update speaker confidence based on consistency
  updateSpeakerConfidence(speakerId: string, newConfidence: number): void {
    const speaker = this.knownSpeakers.get(speakerId);
    if (speaker) {
      speaker.confidence = Math.max(0, Math.min(1, newConfidence));
    }
  }

  // Get speaker distribution analytics
  getSpeakerDistribution(entries: Array<{ speakerInfo?: SpeakerInfo }>): { [speakerId: string]: number } {
    const distribution: { [speakerId: string]: number } = {};
    
    entries.forEach(entry => {
      if (entry.speakerInfo) {
        const id = entry.speakerInfo.id;
        distribution[id] = (distribution[id] || 0) + 1;
      }
    });

    return distribution;
  }

  // Count speaker switches in conversation
  countSpeakerSwitches(entries: Array<{ speakerInfo?: SpeakerInfo }>): number {
    let switches = 0;
    let lastSpeakerId: string | undefined;

    entries.forEach(entry => {
      if (entry.speakerInfo) {
        if (lastSpeakerId && lastSpeakerId !== entry.speakerInfo.id) {
          switches++;
        }
        lastSpeakerId = entry.speakerInfo.id;
      }
    });

    return switches;
  }
}

export const speakerRecognition = new SpeakerRecognition();