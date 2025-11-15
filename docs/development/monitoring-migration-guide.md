# Monitoring System Migration Guide

**Status**: ✅ Phase 1 & 2 Complete  
**Date**: January 15, 2025

## Overview

This guide helps you migrate from old logging patterns to the new unified monitoring system.

## What Changed?

### Before (Old Pattern)
```typescript
// Multiple logging systems
import { logger } from '@/utils/logger';
import { logger as prodLogger } from '@/utils/productionLogger';
import { errorMonitoring } from '@/utils/errorMonitoring';
import { errorTracker } from '@/utils/errorTracking';

// Console statements everywhere
console.log('User logged in');
console.error('API failed', error);
```

### After (New Pattern)
```typescript
// Single unified system
import { logger, monitoring } from '@/utils/monitoring';

// Structured logging
logger.info('User logged in', { userId: '123' });
logger.error('API failed', { endpoint: '/api/users', error: error.message });
```

## Migration Steps

### Step 1: Update Imports

**Old**:
```typescript
import { logger } from '@/utils/logger';
import { createComponentLogger } from '@/utils/logger';
```

**New**:
```typescript
import { logger, createComponentLogger } from '@/utils/monitoring';
```

### Step 2: Replace Console Statements

**Before**:
```typescript
console.log('Fetching users...');
console.error('Failed to fetch users:', error);
```

**After**:
```typescript
logger.info('Fetching users');
logger.error('Failed to fetch users', { error: error.message });
```

### Step 3: Component-Specific Logging

**Before**:
```typescript
console.log('[Header] Component mounted');
```

**After**:
```typescript
const componentLogger = createComponentLogger('Header');
componentLogger.info('Component mounted');
```

### Step 4: Error Tracking

**Before**:
```typescript
try {
  await fetchData();
} catch (error) {
  console.error('Error:', error);
}
```

**After**:
```typescript
try {
  await fetchData();
} catch (error) {
  monitoring.captureAPIError('/api/data', 500, error.message);
  logger.error('Failed to fetch data', { error: error.message });
}
```

## API Reference

### Logger Methods

```typescript
// Debug (development only)
logger.debug('Debugging info', { userId: '123' });

// Info
logger.info('User signed in', { userId: '123', timestamp: Date.now() });

// Warning
logger.warn('Slow API response', { endpoint: '/api/users', duration: 5000 });

// Error
logger.error('API call failed', { endpoint: '/api/users', status: 500 });

// Critical (immediate attention required)
logger.critical('Database connection lost', { attempts: 3 });

// Time an operation
const result = await logger.time('fetchUsers', () => fetchUsers());

// Component logger
const log = createComponentLogger('UserProfile');
log.info('Profile loaded');
```

### Monitoring Methods

```typescript
// Capture errors with context
monitoring.captureError({
  name: 'ValidationError',
  message: 'Invalid email format',
  severity: 'medium',
  category: 'validation',
  userMessage: 'Please enter a valid email address'
});

// Specialized error capture
monitoring.captureUIError('Button click failed', 'MyComponent');
monitoring.captureAPIError('/api/users', 404, 'User not found');
monitoring.captureAuthError('Token expired');
monitoring.captureNetworkError('https://api.example.com', 'Connection timeout');

// Performance tracking
monitoring.capturePerformance({
  metric: 'page_load',
  value: 1200,
  unit: 'ms',
  threshold: 1000,
  exceeded: true
});

// User actions
monitoring.captureUserAction({
  action: 'button_click',
  component: 'LoginForm',
  timestamp: new Date().toISOString(),
  metadata: { buttonId: 'submit' }
});

// Analytics
monitoring.trackEvent({
  event: 'user_signed_up',
  properties: { plan: 'premium' },
  timestamp: new Date().toISOString(),
  sessionId: logger.getSessionId()
});
```

## Common Patterns

### React Component
```typescript
import { useEffect } from 'react';
import { createComponentLogger } from '@/utils/monitoring';

const log = createComponentLogger('UserProfile');

export const UserProfile = () => {
  useEffect(() => {
    log.info('Component mounted');
    return () => log.debug('Component unmounted');
  }, []);

  const handleSubmit = async () => {
    try {
      log.info('Submitting profile update');
      await updateProfile();
      log.info('Profile updated successfully');
    } catch (error) {
      log.error('Profile update failed', { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  };

  return <div>...</div>;
};
```

### API Calls
```typescript
import { logger, monitoring } from '@/utils/monitoring';

async function fetchUsers() {
  try {
    logger.info('Fetching users');
    
    const response = await logger.time('api_fetch_users', async () => {
      return await fetch('/api/users');
    });

    if (!response.ok) {
      monitoring.captureAPIError('/api/users', response.status, 'Failed to fetch users');
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    logger.info('Users fetched successfully', { count: data.length });
    return data;
    
  } catch (error) {
    logger.error('Failed to fetch users', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
    throw error;
  }
}
```

### Error Boundaries
```typescript
import { Component, ReactNode } from 'react';
import { monitoring } from '@/utils/monitoring';

class ErrorBoundary extends Component {
  componentDidCatch(error: Error, errorInfo: any) {
    monitoring.captureError({
      name: error.name,
      message: error.message,
      stack: error.stack,
      severity: 'high',
      category: 'ui',
      userMessage: 'Something went wrong. Please refresh the page.'
    });
  }

  render() {
    return this.props.children;
  }
}
```

## Benefits

### Before
- ❌ Multiple logging systems
- ❌ Inconsistent error handling
- ❌ Console statements everywhere
- ❌ No structured logging
- ❌ Difficult to debug production issues

### After
- ✅ Single unified system
- ✅ Structured logging with context
- ✅ Automatic error tracking
- ✅ Performance monitoring
- ✅ Easy to debug with rich context
- ✅ Production-ready

## Configuration

The monitoring system automatically configures based on environment:

### Development
- All log levels enabled (debug, info, warn, error, critical)
- Console output with colors
- Detailed error stacks
- Performance metrics logged

### Production
- Only warn, error, and critical logged
- Remote logging to service
- Batched log transmission
- Automatic error reporting

## Environment Variables

No environment variables required! The system auto-detects the environment.

## Testing

```typescript
import { logger, monitoring } from '@/utils/monitoring';

describe('MyComponent', () => {
  beforeEach(() => {
    logger.clearLogs();
    monitoring.clear();
  });

  it('logs correctly', () => {
    logger.info('Test log');
    const logs = logger.getLogs();
    expect(logs).toHaveLength(1);
    expect(logs[0].message).toBe('Test log');
  });
});
```

## Troubleshooting

### "Logger not defined"
Make sure you've imported from the correct path:
```typescript
import { logger } from '@/utils/monitoring';
```

### "Monitoring not initialized"
The monitoring hub auto-initializes on window load. If you need to manually initialize:
```typescript
import { monitoring } from '@/utils/monitoring';
monitoring.initialize();
```

### Logs not appearing
Check your environment:
- **Development**: All logs appear in console
- **Production**: Only warn/error/critical logged, sent to remote service

## Support

For questions or issues:
1. Check this guide
2. Review `/docs/security/supabase-security-audit.md`
3. Contact the development team

---

**Last Updated**: January 15, 2025  
**Version**: 1.0.0
