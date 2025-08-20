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

  // Calculate conversation analytics
  calculateAnalytics: (entries: TranscriptEntry[]): any => {
    const validEntries = transcriptUtils.filterValidEntries(entries);
    const userEntries = validEntries.filter(e => e.speaker === 'user');
    const aiEntries = validEntries.filter(e => e.speaker === 'ai');

    return {
      totalEntries: validEntries.length,
      exchanges: Math.min(userEntries.length, aiEntries.length),
      userResponses: userEntries.length,
      aiResponses: aiEntries.length,
      averageConfidence: validEntries.reduce((sum, e) => sum + (e.confidence || 0), 0) / validEntries.length || 0,
      wordCount: validEntries.reduce((sum, e) => sum + e.text.split(' ').length, 0)
    };
  },

  // Export transcript to various formats
  exportToText: (entries: TranscriptEntry[]): string => {
    return transcriptUtils.filterValidEntries(entries)
      .map(entry => {
        const time = entry.timestamp.toLocaleTimeString();
        const speaker = entry.speaker === 'ai' ? 'AI Interviewer' : 'Candidate';
        return `[${time}] ${speaker}: ${entry.text}`;
      })
      .join('\n\n');
  },

  exportToJSON: (entries: TranscriptEntry[]): string => {
    return JSON.stringify(transcriptUtils.filterValidEntries(entries), null, 2);
  }
};