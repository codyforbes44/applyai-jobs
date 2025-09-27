import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      conversationId, 
      userId, 
      anonymousUserId, 
      generateSummary = false,
      extractInsights = false 
    } = await req.json();

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let query = supabase
      .from('conversation_transcripts')
      .select('*');

    if (conversationId) {
      query = query.eq('conversation_id', conversationId);
    } else if (userId) {
      query = query.eq('user_id', userId);
    } else if (anonymousUserId) {
      query = query.eq('anonymous_user_id', anonymousUserId);
    }

    const { data: transcripts, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;

    let processedTranscripts = transcripts;

    // Generate summary if requested
    if (generateSummary && transcripts?.length > 0) {
      for (const transcript of transcripts) {
        if (!transcript.summary && transcript.full_transcript?.messages?.length > 2) {
          const summary = await generateTranscriptSummary(transcript.full_transcript);
          
          await supabase
            .from('conversation_transcripts')
            .update({ summary })
            .eq('id', transcript.id);
          
          transcript.summary = summary;
        }
      }
    }

    // Extract insights if requested
    if (extractInsights && transcripts?.length > 0) {
      for (const transcript of transcripts) {
        if (transcript.full_transcript?.messages?.length > 0) {
          const insights = await extractConversationInsights(transcript.full_transcript);
          
          await supabase
            .from('conversation_transcripts')
            .update({
              topics_discussed: insights.topics,
              skills_mentioned: insights.skills,
              job_interests: insights.jobInterests,
              sentiment_analysis: insights.sentiment
            })
            .eq('id', transcript.id);
          
          // Update the transcript object
          transcript.topics_discussed = insights.topics;
          transcript.skills_mentioned = insights.skills;
          transcript.job_interests = insights.jobInterests;
          transcript.sentiment_analysis = insights.sentiment;
        }
      }
    }

    // Get interaction history if requested
    let interactionHistory = [];
    if (userId || anonymousUserId) {
      let historyQuery = supabase
        .from('candidate_interaction_history')
        .select('*');

      if (userId) {
        historyQuery = historyQuery.eq('user_id', userId);
      } else if (anonymousUserId) {
        historyQuery = historyQuery.eq('anonymous_user_id', anonymousUserId);
      }

      const { data: history } = await historyQuery
        .order('created_at', { ascending: false })
        .limit(50);

      interactionHistory = history || [];
    }

    return new Response(JSON.stringify({
      success: true,
      transcripts: processedTranscripts,
      interactionHistory,
      totalTranscripts: transcripts?.length || 0,
      totalInteractions: interactionHistory.length
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error retrieving conversation data:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Helper function to generate transcript summary
async function generateTranscriptSummary(fullTranscript: any): Promise<string> {
  try {
    const messages = fullTranscript.messages || [];
    if (messages.length === 0) return '';

    // Extract key conversation points
    const userMessages = messages.filter((msg: any) => msg.user_message).map((msg: any) => msg.user_message);
    const aiResponses = messages.filter((msg: any) => msg.ai_response).map((msg: any) => msg.ai_response);

    // Create a simple summary (can be enhanced with AI summarization)
    const totalMessages = messages.length;
    const conversationTopics = extractTopicsFromMessages(userMessages.concat(aiResponses));
    
    return `Conversation with ${totalMessages} exchanges. Key topics: ${conversationTopics.join(', ')}. Duration: ${messages.length * 30} seconds (estimated).`;
  } catch (error) {
    console.error('Error generating summary:', error);
    return 'Summary generation failed';
  }
}

// Helper function to extract conversation insights
async function extractConversationInsights(fullTranscript: any) {
  const messages = fullTranscript.messages || [];
  const allText = messages.map((msg: any) => `${msg.user_message || ''} ${msg.ai_response || ''}`).join(' ');
  
  return {
    topics: extractTopicsFromMessages([allText]),
    skills: extractSkillsFromText(allText),
    jobInterests: extractJobInterestsFromText(allText),
    sentiment: analyzeSentiment(allText)
  };
}

// Simple topic extraction
function extractTopicsFromMessages(messages: string[]): string[] {
  const topics = new Set<string>();
  const topicKeywords = {
    'career_development': ['career', 'development', 'growth', 'advancement'],
    'job_search': ['job', 'position', 'role', 'opportunity', 'hiring'],
    'skills': ['skill', 'ability', 'experience', 'expertise'],
    'interview': ['interview', 'questions', 'preparation'],
    'salary': ['salary', 'compensation', 'pay', 'benefits'],
    'work_environment': ['culture', 'environment', 'team', 'remote', 'office']
  };

  const text = messages.join(' ').toLowerCase();
  
  Object.entries(topicKeywords).forEach(([topic, keywords]) => {
    if (keywords.some(keyword => text.includes(keyword))) {
      topics.add(topic);
    }
  });

  return Array.from(topics);
}

// Simple skills extraction
function extractSkillsFromText(text: string): string[] {
  const skills = new Set<string>();
  const skillKeywords = [
    'javascript', 'python', 'java', 'react', 'angular', 'vue', 'node.js',
    'sql', 'mongodb', 'postgresql', 'aws', 'azure', 'docker', 'kubernetes',
    'machine learning', 'ai', 'data science', 'project management'
  ];

  const lowerText = text.toLowerCase();
  skillKeywords.forEach(skill => {
    if (lowerText.includes(skill)) {
      skills.add(skill);
    }
  });

  return Array.from(skills);
}

// Simple job interests extraction
function extractJobInterestsFromText(text: string): string[] {
  const interests = new Set<string>();
  const jobKeywords = [
    'software developer', 'data scientist', 'product manager', 'designer',
    'engineer', 'analyst', 'consultant', 'manager', 'specialist'
  ];

  const lowerText = text.toLowerCase();
  jobKeywords.forEach(job => {
    if (lowerText.includes(job)) {
      interests.add(job);
    }
  });

  return Array.from(interests);
}

// Simple sentiment analysis
function analyzeSentiment(text: string): any {
  const positiveWords = ['great', 'good', 'excellent', 'amazing', 'love', 'like', 'interested', 'excited'];
  const negativeWords = ['bad', 'terrible', 'hate', 'dislike', 'concerned', 'worried', 'difficult'];

  const lowerText = text.toLowerCase();
  const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
  const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;

  let sentiment = 'neutral';
  if (positiveCount > negativeCount) sentiment = 'positive';
  else if (negativeCount > positiveCount) sentiment = 'negative';

  return {
    overall: sentiment,
    positive_score: positiveCount,
    negative_score: negativeCount,
    confidence: Math.abs(positiveCount - negativeCount) / (positiveCount + negativeCount + 1)
  };
}