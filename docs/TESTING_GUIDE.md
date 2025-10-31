# Comprehensive Testing Guide

## Week 3: Testing & Validation

This guide provides detailed testing procedures for all critical functionality before production launch.

## Table of Contents
1. [Security Testing](#security-testing)
2. [Performance Testing](#performance-testing)
3. [User Flow Testing](#user-flow-testing)
4. [Cross-Browser Testing](#cross-browser-testing)
5. [Mobile Testing](#mobile-testing)
6. [Accessibility Testing](#accessibility-testing)

---

## Security Testing

### 1. Authentication & Authorization

#### Test Password Security
```bash
# Test 1: Password strength requirements
- Try passwords less than 8 characters → Should reject
- Try passwords without uppercase → Should reject
- Try passwords without numbers → Should reject
- Try common passwords (password123) → Should reject

# Test 2: Password reset flow
- Request password reset
- Verify email received
- Click reset link
- Change password
- Verify old password no longer works
- Verify new password works
```

#### Test Rate Limiting
```javascript
// Test 3: Login rate limiting
// Rapidly attempt 10 failed logins
for (let i = 0; i < 10; i++) {
  // Should be blocked after 5 attempts
  await attemptLogin('user@example.com', 'wrongpassword');
}
// Expected: Account locked or rate limit error

// Test 4: API rate limiting
// Make 100 rapid requests to public endpoint
for (let i = 0; i < 100; i++) {
  await fetch('/api/public-endpoint');
}
// Expected: 429 Too Many Requests after limit
```

#### Test Row Level Security (RLS)
```sql
-- Test 5: User can only see their own data
-- Login as user A
SELECT * FROM profiles WHERE user_id != auth.uid();
-- Expected: No results (other users' data is hidden)

-- Test 6: Admins can see all data
-- Login as admin
SELECT * FROM profiles;
-- Expected: All profiles visible

-- Test 7: Unauthenticated access
-- Logout, then:
SELECT * FROM profiles;
-- Expected: No data or public-only data
```

#### Test SQL Injection
```javascript
// Test 8: SQL injection in search
// Try: '; DROP TABLE users; --
const maliciousInput = "'; DROP TABLE users; --";
await searchJobs(maliciousInput);
// Expected: Input sanitized, no SQL executed

// Test 9: SQL injection in filters
const payload = "1 OR 1=1";
await filterJobs({ location: payload });
// Expected: Treated as literal string, not SQL
```

#### Test XSS (Cross-Site Scripting)
```javascript
// Test 10: XSS in profile fields
const xssPayload = '<script>alert("XSS")</script>';
await updateProfile({ bio: xssPayload });
// Expected: Script tags escaped or sanitized

// Test 11: XSS in job descriptions
await createJob({ description: xssPayload });
// Expected: Content sanitized, no script execution
```

### 2. API Security

#### Test CORS Configuration
```javascript
// Test 12: CORS from allowed origin
fetch('https://your-domain.com/api/endpoint', {
  method: 'POST',
  headers: { 'Origin': 'https://your-domain.com' }
});
// Expected: Success

// Test 13: CORS from unauthorized origin
fetch('https://your-domain.com/api/endpoint', {
  method: 'POST',
  headers: { 'Origin': 'https://malicious-site.com' }
});
// Expected: CORS error
```

#### Test API Authentication
```javascript
// Test 14: API call without token
fetch('/api/protected-endpoint');
// Expected: 401 Unauthorized

// Test 15: API call with invalid token
fetch('/api/protected-endpoint', {
  headers: { 'Authorization': 'Bearer invalid-token' }
});
// Expected: 401 Unauthorized

// Test 16: API call with expired token
// Use token that's 2 hours old (JWT expiry is 1 hour)
// Expected: 401 Unauthorized with token_expired error
```

### 3. Session Security

#### Test Session Timeout
```javascript
// Test 17: Session expires after 1 hour
// Login, wait 61 minutes, make request
await login();
await sleep(61 * 60 * 1000); // 61 minutes
await makeAuthenticatedRequest();
// Expected: Session expired, redirect to login

// Test 18: Session refresh on activity
await login();
await sleep(50 * 60 * 1000); // 50 minutes
await makeAuthenticatedRequest(); // Activity refreshes session
await sleep(50 * 60 * 1000); // Another 50 minutes
await makeAuthenticatedRequest();
// Expected: Still authenticated (session refreshed)
```

### 4. File Upload Security

#### Test File Upload Validation
```javascript
// Test 19: Upload executable file
const maliciousFile = new File(['#!/bin/bash\nrm -rf /'], 'malicious.sh');
await uploadResume(maliciousFile);
// Expected: Rejected (wrong file type)

// Test 20: Upload oversized file
const largeFile = new File([new ArrayBuffer(100 * 1024 * 1024)], 'large.pdf');
await uploadResume(largeFile);
// Expected: Rejected (file too large, max 50MB)

// Test 21: Upload file with malicious name
const fileWithBadName = new File(['content'], '../../../etc/passwd');
await uploadResume(fileWithBadName);
// Expected: Filename sanitized
```

---

## Performance Testing

### 1. Lighthouse Audit

```bash
# Test 22: Run Lighthouse for all key pages
npx lighthouse https://your-domain.com --view
npx lighthouse https://your-domain.com/jobs --view
npx lighthouse https://your-domain.com/profile --view

# Target Scores:
# Performance: > 90
# Accessibility: > 95
# Best Practices: > 95
# SEO: > 90
```

### 2. Core Web Vitals

#### Measure LCP (Largest Contentful Paint)
```javascript
// Test 23: LCP should be < 2.5s
new PerformanceObserver((list) => {
  const entries = list.getEntries();
  const lastEntry = entries[entries.length - 1];
  console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
  // Expected: < 2500ms
}).observe({ entryTypes: ['largest-contentful-paint'] });
```

#### Measure FID (First Input Delay)
```javascript
// Test 24: FID should be < 100ms
new PerformanceObserver((list) => {
  const entries = list.getEntries();
  entries.forEach((entry) => {
    const fid = entry.processingStart - entry.startTime;
    console.log('FID:', fid);
    // Expected: < 100ms
  });
}).observe({ entryTypes: ['first-input'] });
```

#### Measure CLS (Cumulative Layout Shift)
```javascript
// Test 25: CLS should be < 0.1
let clsValue = 0;
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (!entry.hadRecentInput) {
      clsValue += entry.value;
    }
  }
  console.log('CLS:', clsValue);
  // Expected: < 0.1
}).observe({ entryTypes: ['layout-shift'] });
```

### 3. Load Testing

#### Test Concurrent Users
```bash
# Test 26: Load test with 100 concurrent users
# Using Apache Bench (ab) or similar tool
ab -n 1000 -c 100 https://your-domain.com/

# Expected:
# - 95% of requests complete in < 2s
# - 0% error rate
# - Server stable, no crashes
```

#### Test Database Performance
```sql
-- Test 27: Complex query performance
EXPLAIN ANALYZE
SELECT j.*, COUNT(a.id) as application_count
FROM jobs j
LEFT JOIN applications a ON j.id = a.job_id
WHERE j.status = 'active'
GROUP BY j.id
ORDER BY j.created_at DESC
LIMIT 50;

-- Expected: Query time < 100ms
-- Verify indexes are being used
```

#### Test Edge Function Performance
```javascript
// Test 28: Edge function response time
const start = Date.now();
await fetch('https://shfmhmreawwfjbaeiogp.supabase.co/functions/v1/ai-job-matching');
const duration = Date.now() - start;
console.log('Edge function response time:', duration);
// Expected: < 500ms
```

### 4. Bundle Size Analysis

```bash
# Test 29: Check bundle size
npm run build
# Check dist/ folder

# Targets:
# - Initial JS bundle: < 200KB (gzipped)
# - Total initial load: < 500KB
# - Lazy-loaded chunks: < 100KB each
```

---

## User Flow Testing

### Job Seeker Flows

#### Flow 1: New User Registration
```
1. Navigate to /auth
2. Click "Sign Up"
3. Enter email, password
4. Verify email validation works
5. Submit form
6. Check email for verification link
7. Click verification link
8. Verify redirected to profile setup
9. Complete profile
10. Verify profile saved correctly
```

#### Flow 2: Job Search and Application
```
1. Login as job seeker
2. Navigate to /jobs
3. Use filters (location, type, etc.)
4. Verify results update
5. Click on job card
6. Review job details
7. Click "Apply Now"
8. Fill application form
9. Upload resume
10. Submit application
11. Verify success message
12. Check application appears in dashboard
```

#### Flow 3: AI Interview
```
1. Login as job seeker
2. Navigate to application with interview
3. Click "Start Interview"
4. Grant microphone permissions
5. Wait for AI interviewer to connect
6. Answer 3-5 questions
7. Verify transcription appears
8. Complete interview
9. Verify completion screen shows
10. Check interview recorded in database
```

### Employer Flows

#### Flow 4: Employer Registration
```
1. Navigate to /employer-partnership
2. Fill employer interest form
3. Submit form
4. Verify form submission
5. Register for account
6. Complete company profile
7. Verify profile saved
```

#### Flow 5: Post New Job
```
1. Login as employer
2. Navigate to admin/jobs
3. Click "Create Job"
4. Fill job details
5. Add requirements
6. Set salary range
7. Publish job
8. Verify job appears in listings
9. Verify job searchable by seekers
```

#### Flow 6: Review Applications
```
1. Login as employer
2. Navigate to admin/applications
3. View list of applications
4. Click on application
5. Review resume and answers
6. Watch/listen to interview recording
7. Add notes
8. Change application status
9. Verify status change saved
```

### Admin Flows

#### Flow 7: User Management
```
1. Login as admin
2. Navigate to admin/users
3. Search for specific user
4. View user details
5. Change user role
6. Verify role change applied
7. Test new permissions work
```

#### Flow 8: Security Monitoring
```
1. Login as admin
2. Navigate to admin/security
3. Review security events
4. Check for anomalies
5. View rate limit logs
6. Verify alerts working
```

---

## Cross-Browser Testing

### Test Matrix

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Authentication | ✓ | ✓ | ✓ | ✓ |
| Job Search | ✓ | ✓ | ✓ | ✓ |
| Voice Interview | ✓ | ✓ | ✓ | ✓ |
| File Upload | ✓ | ✓ | ✓ | ✓ |
| Responsive Design | ✓ | ✓ | ✓ | ✓ |

### Browser-Specific Tests

```javascript
// Test 30: Voice recording on Safari
// Safari requires special permissions handling
if (navigator.vendor.includes('Apple')) {
  // Test microphone access
  // Test audio recording
  // Test WebRTC connection
}

// Test 31: Local storage on private browsing
// Test that app works in incognito/private mode
// Some features may be limited
```

---

## Mobile Testing

### Device Testing Matrix

Test on real devices:
- iPhone 12/13/14 (iOS 15+)
- Samsung Galaxy S21/S22 (Android 11+)
- Google Pixel 6/7 (Android 12+)
- iPad (latest)

### Mobile-Specific Tests

```
Test 32: Touch interactions
- Tap buttons and links
- Swipe gestures
- Pinch to zoom (where applicable)
- Long press actions

Test 33: Mobile forms
- Input fields focus correctly
- Keyboard doesn't obscure inputs
- Autocomplete works
- Date pickers work on mobile

Test 34: Mobile navigation
- Hamburger menu works
- Bottom navigation (if present)
- Back button behavior
- Deep linking works

Test 35: Mobile performance
- Page load time on 3G/4G
- Images load properly
- No horizontal scrolling
- Acceptable battery usage
```

---

## Accessibility Testing

### Automated Testing
```bash
# Test 36: axe DevTools audit
# Install axe extension
# Run audit on key pages
# Fix all critical and serious issues
```

### Manual Testing

```
Test 37: Keyboard navigation
- Tab through entire page
- Verify focus indicators visible
- Test all interactive elements
- Escape key closes modals
- Enter key submits forms

Test 38: Screen reader testing
- Test with NVDA (Windows)
- Test with JAWS (Windows)
- Test with VoiceOver (Mac/iOS)
- Verify all content announced
- Verify ARIA labels correct

Test 39: Color contrast
- Use contrast checker tool
- Verify all text meets WCAG AA (4.5:1)
- Test in high contrast mode
- Verify color not only indicator

Test 40: Zoom testing
- Test at 200% zoom
- Test at 400% zoom
- Verify no content cut off
- Verify layout remains usable
```

---

## Automated Test Scripts

### Run All Tests
```bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Generate coverage report
npm run test:coverage
# Target: > 80% coverage
```

---

## Bug Severity Classification

### Critical (P0)
- Data loss or corruption
- Security vulnerabilities
- Complete service outage
- **Action**: Fix immediately

### High (P1)
- Core feature broken
- Performance severely degraded
- Authentication issues
- **Action**: Fix within 24 hours

### Medium (P2)
- Secondary feature broken
- Minor performance issues
- UI glitches
- **Action**: Fix within 1 week

### Low (P3)
- Cosmetic issues
- Nice-to-have features
- Minor typos
- **Action**: Fix when possible

---

## Testing Sign-off

Before launch, confirm:
- [ ] All P0 and P1 bugs fixed
- [ ] Security tests passed
- [ ] Performance targets met
- [ ] All user flows work
- [ ] Cross-browser compatible
- [ ] Mobile responsive
- [ ] Accessible (WCAG AA)
- [ ] Load tested

**Tested by**: _________________________ **Date**: _____________

**Approved by**: _________________________ **Date**: _____________
