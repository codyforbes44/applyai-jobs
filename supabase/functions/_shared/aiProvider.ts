/**
 * Centralized AI provider utilities
 * Eliminates duplicate AI provider selection logic across edge functions
 */

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIRequestOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AIResponse {
  content: string;
  provider: string;
  success: boolean;
}

/**
 * Get AI response from configured provider
 */
export async function getAIResponse(
  provider: string,
  messages: AIMessage[],
  options: AIRequestOptions = {}
): Promise<AIResponse> {
  const { maxTokens = 1000, temperature = 0.2 } = options;

  try {
    if (provider === 'anthropic') {
      return await getAnthropicResponse(messages, maxTokens);
    } else if (provider === 'xai') {
      return await getXAIResponse(messages, maxTokens, temperature);
    } else {
      return await getOpenAIResponse(messages, maxTokens, temperature);
    }
  } catch (error) {
    console.error(`AI Provider (${provider}) error:`, error);
    throw error;
  }
}

/**
 * Anthropic Claude API
 */
async function getAnthropicResponse(
  messages: AIMessage[],
  maxTokens: number
): Promise<AIResponse> {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not configured');
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      messages: messages.filter(m => m.role !== 'system'),
      system: messages.find(m => m.role === 'system')?.content
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error: ${errorText}`);
  }

  const data = await response.json();
  return {
    content: data.content[0].text,
    provider: 'anthropic',
    success: true
  };
}

/**
 * xAI Grok API
 */
async function getXAIResponse(
  messages: AIMessage[],
  maxTokens: number,
  temperature: number
): Promise<AIResponse> {
  const apiKey = Deno.env.get('XAI_API_KEY');
  if (!apiKey) {
    throw new Error('XAI_API_KEY not configured');
  }

  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'grok-beta',
      messages,
      max_tokens: maxTokens,
      temperature
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`xAI API error: ${errorText}`);
  }

  const data = await response.json();
  return {
    content: data.choices[0].message.content,
    provider: 'xai',
    success: true
  };
}

/**
 * OpenAI GPT API
 */
async function getOpenAIResponse(
  messages: AIMessage[],
  maxTokens: number,
  temperature: number
): Promise<AIResponse> {
  const apiKey = Deno.env.get('OPENAI_API_KEY');
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4.1-2025-04-14',
      messages,
      max_tokens: maxTokens,
      temperature
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API error: ${errorText}`);
  }

  const data = await response.json();
  return {
    content: data.choices[0].message.content,
    provider: 'openai',
    success: true
  };
}

/**
 * Get AI settings from database
 */
export async function getAISettings(supabase: any) {
  const { data, error } = await supabase
    .from('ai_settings')
    .select('*')
    .single();

  if (error) {
    console.error('Error fetching AI settings:', error);
    throw new Error('Failed to get AI settings');
  }

  return data;
}
