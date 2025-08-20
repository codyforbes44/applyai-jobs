import { TranscriptEntry, TranscriptionCache } from '@/types/transcription';

class InMemoryTranscriptionCache implements TranscriptionCache {
  private cache = new Map<string, TranscriptEntry[]>();
  private maxEntries: number;

  constructor(maxEntries = 10) {
    this.maxEntries = maxEntries;
  }

  get(sessionId: string): TranscriptEntry[] | null {
    const entries = this.cache.get(sessionId);
    if (entries) {
      console.log(`📚 Cache hit for session ${sessionId}: ${entries.length} entries`);
      return [...entries]; // Return copy to prevent mutations
    }
    console.log(`📚 Cache miss for session ${sessionId}`);
    return null;
  }

  set(sessionId: string, entries: TranscriptEntry[]): void {
    // Implement LRU eviction if we exceed max entries
    if (this.cache.size >= this.maxEntries && !this.cache.has(sessionId)) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        console.log(`📚 Evicting old cache entry: ${firstKey}`);
        this.cache.delete(firstKey);
      }
    }

    // Store copy to prevent external mutations
    this.cache.set(sessionId, [...entries]);
    console.log(`📚 Cached ${entries.length} entries for session ${sessionId}`);
  }

  clear(sessionId?: string): void {
    if (sessionId) {
      this.cache.delete(sessionId);
      console.log(`📚 Cleared cache for session ${sessionId}`);
    } else {
      this.cache.clear();
      console.log('📚 Cleared entire transcription cache');
    }
  }

  size(): number {
    return this.cache.size;
  }

  // Additional utility methods
  getAllSessions(): string[] {
    return Array.from(this.cache.keys());
  }

  getStats(): { totalSessions: number; totalEntries: number } {
    let totalEntries = 0;
    for (const entries of this.cache.values()) {
      totalEntries += entries.length;
    }
    return {
      totalSessions: this.cache.size,
      totalEntries
    };
  }
}

// Singleton instance
export const transcriptionCache = new InMemoryTranscriptionCache();

// Utility functions for transcript management
export const transcriptUtils = {
  // Filter out system messages and invalid entries
  filterValidEntries: (entries: TranscriptEntry[]): TranscriptEntry[] => {
    const systemMessages = [
      'interview session started',
      'interview session ended',
      'welcome!',
      'thank you!',
      'connection established',
      'session ready',
      'initializing',
      'connecting',
      '[debug]'
    ];

    return entries.filter(entry => {
      if (!entry.text?.trim() || entry.text.trim().length < 3) return false;
      
      const lowerText = entry.text.toLowerCase().trim();
      return !systemMessages.some(sys => lowerText.includes(sys));
    });
  },

  // Calculate conversation analytics with enhanced features
  calculateAnalytics: (entries: TranscriptEntry[]): any => {
    const validEntries = transcriptUtils.filterValidEntries(entries);
    
    if (validEntries.length === 0) {
      return {
        totalEntries: 0,
        averageConfidence: 0,
        speakingTime: { user: 0, ai: 0 },
        conversationMetrics: {
          exchanges: 0,
          averageResponseTime: 0,
          interruptions: 0
        },
        sentimentAnalytics: {
          overallSentiment: { score: 0, magnitude: 0, label: 'neutral', confidence: 0 },
          userSentiment: { score: 0, magnitude: 0, label: 'neutral', confidence: 0 },
          aiSentiment: { score: 0, magnitude: 0, label: 'neutral', confidence: 0 },
          sentimentTrend: []
        },
        speakerAnalytics: {
          identifiedSpeakers: [],
          speakerDistribution: {},
          speakerSwitches: 0
        }
      };
    }

    const totalEntries = validEntries.length;
    const confidences = validEntries.filter(e => e.confidence !== undefined).map(e => e.confidence!);
    const averageConfidence = confidences.length > 0 
      ? confidences.reduce((sum, c) => sum + c, 0) / confidences.length 
      : 0;

    // Calculate speaking time (estimated based on text length and typical speaking rate)
    const userEntries = validEntries.filter(e => e.speaker === 'user');
    const aiEntries = validEntries.filter(e => e.speaker === 'ai');
    
    const estimateSpeakingTime = (text: string) => {
      // Average speaking rate: ~150 words per minute
      const wordCount = text.split(/\s+/).length;
      return (wordCount / 150) * 60; // seconds
    };

    const userSpeakingTime = userEntries.reduce((total, entry) => 
      total + estimateSpeakingTime(entry.text), 0
    );
    const aiSpeakingTime = aiEntries.reduce((total, entry) => 
      total + estimateSpeakingTime(entry.text), 0
    );

    // Calculate conversation metrics
    const exchanges = Math.min(userEntries.length, aiEntries.length);
    const timestamps = validEntries.map(e => e.timestamp.getTime());
    const responseDelays = [];
    
    for (let i = 1; i < timestamps.length; i++) {
      const delay = timestamps[i] - timestamps[i - 1];
      if (delay < 30000) { // Only count reasonable response times (< 30 seconds)
        responseDelays.push(delay);
      }
    }

    const averageResponseTime = responseDelays.length > 0
      ? responseDelays.reduce((sum, delay) => sum + delay, 0) / responseDelays.length / 1000
      : 0;

    // Count interruptions (overlapping speech or very quick responses)
    const interruptions = responseDelays.filter(delay => delay < 1000).length;

    // Calculate sentiment analytics
    const userSentiments = userEntries.filter(e => e.sentiment).map(e => e.sentiment!);
    const aiSentiments = aiEntries.filter(e => e.sentiment).map(e => e.sentiment!);
    const allSentiments = validEntries.filter(e => e.sentiment).map(e => e.sentiment!);

    const getOverallSentiment = (analyses: any[]) => {
      if (analyses.length === 0) {
        return { score: 0, magnitude: 0, label: 'neutral' as const, confidence: 0 };
      }
      
      const avgScore = analyses.reduce((sum: number, a: any) => sum + a.score, 0) / analyses.length;
      const avgMagnitude = analyses.reduce((sum: number, a: any) => sum + a.magnitude, 0) / analyses.length;
      const avgConfidence = analyses.reduce((sum: number, a: any) => sum + a.confidence, 0) / analyses.length;
      
      let label: 'positive' | 'negative' | 'neutral';
      if (avgScore > 0.1) {
        label = 'positive';
      } else if (avgScore < -0.1) {
        label = 'negative';
      } else {
        label = 'neutral';
      }

      return {
        score: avgScore,
        magnitude: avgMagnitude,
        label,
        confidence: avgConfidence
      };
    };

    const overallSentiment = getOverallSentiment(allSentiments);
    const userSentiment = getOverallSentiment(userSentiments);
    const aiSentiment = getOverallSentiment(aiSentiments);

    const sentimentTrend = validEntries
      .filter(e => e.sentiment)
      .map(e => ({ timestamp: e.timestamp, sentiment: e.sentiment!.score }));

    // Calculate speaker analytics
    const identifiedSpeakers = Array.from(
      new Map(validEntries.filter(e => e.speakerInfo).map(e => [e.speakerInfo!.id, e.speakerInfo!])).values()
    );

    const speakerDistribution: { [speakerId: string]: number } = {};
    validEntries.forEach(entry => {
      if (entry.speakerInfo) {
        const id = entry.speakerInfo.id;
        speakerDistribution[id] = (speakerDistribution[id] || 0) + 1;
      }
    });

    let speakerSwitches = 0;
    let lastSpeakerId: string | undefined;
    validEntries.forEach(entry => {
      if (entry.speakerInfo) {
        if (lastSpeakerId && lastSpeakerId !== entry.speakerInfo.id) {
          speakerSwitches++;
        }
        lastSpeakerId = entry.speakerInfo.id;
      }
    });

    return {
      totalEntries,
      averageConfidence,
      speakingTime: {
        user: userSpeakingTime,
        ai: aiSpeakingTime
      },
      conversationMetrics: {
        exchanges,
        averageResponseTime,
        interruptions
      },
      sentimentAnalytics: {
        overallSentiment,
        userSentiment,
        aiSentiment,
        sentimentTrend
      },
      speakerAnalytics: {
        identifiedSpeakers,
        speakerDistribution,
        speakerSwitches
      }
    };
  },

  // Export transcript to various formats
  exportToText: (entries: TranscriptEntry[]): string => {
    return transcriptUtils.filterValidEntries(entries)
      .map(entry => {
        const time = entry.timestamp.toLocaleTimeString();
        const speakerName = entry.speakerInfo?.name || (entry.speaker === 'ai' ? 'AI Interviewer' : 'Candidate');
        const sentiment = entry.sentiment ? ` [${entry.sentiment.label}]` : '';
        return `[${time}] ${speakerName}${sentiment}: ${entry.text}`;
      })
      .join('\n\n');
  },

  exportToJSON: (entries: TranscriptEntry[]): string => {
    return JSON.stringify(transcriptUtils.filterValidEntries(entries), null, 2);
  }
};