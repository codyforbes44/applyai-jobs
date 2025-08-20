import { SentimentAnalysis } from '@/types/transcription';

// Simple sentiment analysis based on keyword patterns
// In production, you'd use a more sophisticated NLP service
class SentimentAnalyzer {
  private positiveWords = [
    'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'perfect', 'love', 'like',
    'happy', 'pleased', 'satisfied', 'impressed', 'outstanding', 'brilliant', 'awesome', 'superb',
    'delighted', 'thrilled', 'excited', 'comfortable', 'confident', 'optimistic', 'successful',
    'effective', 'efficient', 'helpful', 'valuable', 'beneficial', 'positive', 'strong', 'skilled'
  ];

  private negativeWords = [
    'bad', 'terrible', 'awful', 'horrible', 'worst', 'hate', 'dislike', 'angry', 'frustrated',
    'disappointed', 'concerned', 'worried', 'stressed', 'difficult', 'challenging', 'problem',
    'issue', 'trouble', 'fail', 'failed', 'wrong', 'error', 'mistake', 'unfortunate', 'sad',
    'upset', 'annoyed', 'confused', 'unclear', 'weak', 'poor', 'ineffective', 'useless'
  ];

  private intensifiers = [
    'very', 'extremely', 'incredibly', 'really', 'quite', 'absolutely', 'completely', 'totally',
    'entirely', 'perfectly', 'seriously', 'definitely', 'certainly', 'obviously', 'clearly'
  ];

  analyze(text: string): SentimentAnalysis {
    const words = text.toLowerCase().split(/\s+/);
    let positiveScore = 0;
    let negativeScore = 0;
    let intensity = 1;

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      
      // Check for intensifiers
      if (this.intensifiers.includes(word)) {
        intensity = 1.5;
        continue;
      }

      // Check for positive words
      if (this.positiveWords.includes(word)) {
        positiveScore += intensity;
      }

      // Check for negative words
      if (this.negativeWords.includes(word)) {
        negativeScore += intensity;
      }

      // Reset intensity after processing
      intensity = 1;
    }

    // Calculate overall sentiment score (-1 to 1)
    const totalScore = positiveScore + negativeScore;
    const score = totalScore === 0 ? 0 : (positiveScore - negativeScore) / totalScore;
    
    // Calculate magnitude (0 to 1) - how strong the sentiment is
    const magnitude = Math.min(totalScore / words.length, 1);
    
    // Determine label
    let label: 'positive' | 'negative' | 'neutral';
    if (score > 0.1) {
      label = 'positive';
    } else if (score < -0.1) {
      label = 'negative';
    } else {
      label = 'neutral';
    }

    // Calculate confidence based on magnitude and word count
    const confidence = Math.min(magnitude * (words.length / 10), 1);

    return {
      score: Math.max(-1, Math.min(1, score)),
      magnitude,
      label,
      confidence
    };
  }

  // Analyze multiple entries for trend analysis
  analyzeTrend(entries: Array<{ text: string; timestamp: Date }>): Array<{ timestamp: Date; sentiment: number }> {
    return entries.map(entry => ({
      timestamp: entry.timestamp,
      sentiment: this.analyze(entry.text).score
    }));
  }

  // Get overall sentiment from multiple analyses
  getOverallSentiment(analyses: SentimentAnalysis[]): SentimentAnalysis {
    if (analyses.length === 0) {
      return { score: 0, magnitude: 0, label: 'neutral', confidence: 0 };
    }

    const avgScore = analyses.reduce((sum, a) => sum + a.score, 0) / analyses.length;
    const avgMagnitude = analyses.reduce((sum, a) => sum + a.magnitude, 0) / analyses.length;
    const avgConfidence = analyses.reduce((sum, a) => sum + a.confidence, 0) / analyses.length;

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
  }
}

export const sentimentAnalyzer = new SentimentAnalyzer();