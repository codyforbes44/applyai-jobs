/**
 * Unified Monitoring System Types
 * Consolidates logging, error tracking, and performance monitoring
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'critical';
export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';
export type MonitoringEnvironment = 'development' | 'production';

export interface LogContext {
  component?: string;
  userId?: string;
  sessionId?: string;
  action?: string;
  metadata?: Record<string, any>;
  [key: string]: any;
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: LogContext;
  error?: ErrorDetails;
  performance?: PerformanceMetrics;
}

export interface ErrorDetails {
  name: string;
  message: string;
  stack?: string;
  code?: string;
  severity: ErrorSeverity;
  category: ErrorCategory;
  userMessage?: string;
}

export type ErrorCategory = 
  | 'network'
  | 'validation'
  | 'authentication'
  | 'authorization'
  | 'database'
  | 'api'
  | 'ui'
  | 'javascript'
  | 'analytics'
  | 'application'
  | 'unknown';

export interface PerformanceMetrics {
  metric: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count';
  threshold?: number;
  exceeded?: boolean;
}

export interface MonitoringConfig {
  environment: MonitoringEnvironment;
  enableConsole: boolean;
  enableRemote: boolean;
  enablePerformance: boolean;
  batchSize: number;
  flushInterval: number;
  maxQueueSize: number;
  logLevels: LogLevel[];
}

export interface NetworkRequest {
  url: string;
  method: string;
  status: number;
  duration: number;
  timestamp: string;
  error?: string;
}

export interface UserAction {
  action: string;
  component: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface AnalyticsEvent {
  event: string;
  properties?: Record<string, any>;
  timestamp?: string;
  userId?: string;
  sessionId?: string;
}
