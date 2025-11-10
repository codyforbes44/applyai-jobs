/**
 * Centralized application constants
 * Single source of truth for hardcoded values
 */

// Job Titles
export const JOB_TITLES: Record<string, string> = {
  "1": "Senior Software Engineer",
  "2": "Product Manager",
  "3": "Data Scientist",
  "4": "UX Designer",
  "5": "DevOps Engineer"
};

// Rate Limiting
export const RATE_LIMITS = {
  LOGIN: { max: 5, windowMinutes: 15, blockMinutes: 30 },
  SIGNUP: { max: 3, windowMinutes: 60, blockMinutes: 120 },
  PUBLIC_API: { max: 10, windowMinutes: 60 }
} as const;

// Validation Rules
export const VALIDATION_RULES = {
  PASSWORD_MIN_LENGTH: 8,
  EMAIL_MAX_LENGTH: 254,
  NAME_MAX_LENGTH: 100,
  MESSAGE_MAX_LENGTH: 1000,
  PHONE_MIN_LENGTH: 10
} as const;

// Interview Settings
export const INTERVIEW = {
  DEFAULT_DURATION_MINUTES: 10,
  DEFAULT_QUESTIONS_COUNT: 5,
  MIN_PASSING_SCORE: 60,
  QUESTION_TIME_LIMITS: {
    general: 300,      // 5 minutes
    behavioral: 420,   // 7 minutes
    technical: 600,    // 10 minutes
    situational: 480   // 8 minutes
  },
  DIFFICULTY_MULTIPLIERS: {
    easy: 0.8,
    medium: 1.0,
    hard: 1.3
  }
} as const;

// CORS Settings (for reference, actual implementation in edge functions)
export const CORS_CONFIG = {
  ALLOWED_ORIGINS: '*',
  ALLOWED_HEADERS: 'authorization, x-client-info, apikey, content-type, x-js-token, x-real-ip, x-forwarded-for',
  ALLOWED_METHODS: 'GET, POST, PUT, DELETE, OPTIONS'
} as const;

// Anonymous User Settings
export const ANONYMOUS = {
  CLEANUP_DAYS: 7,
  EMAIL_SUFFIX: '@temp.local'
} as const;

// ElevenLabs Voice Agents
export const ELEVENLABS = {
  INTERVIEW_AGENT_ID: 'agent_3001k1v7zbqdf80txwzf51e209rm', // Job-specific interviews
  JOB_SEARCH_AGENT_ID: 'agent_8401k6cbepnmfzp8ydqwszy1svmt', // General job search
  PHONE_NUMBER: '+12512775924',
  FALLBACK_PHONE_NUMBERS: {
    JOB_SEARCH: '+12512775924',
    INTERVIEW: '+14782427759'
  }
} as const;
