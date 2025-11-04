# Phase 6: Comprehensive Security Testing Guide 🧪

## 🎯 Overview

This guide provides detailed testing procedures to verify all security measures are working correctly.

**Estimated Time:** 45-60 minutes  
**Difficulty:** Moderate

---

## 1️⃣ Bot Detection Testing (10 minutes)

### Test 1.1: Normal User Access
**Expected:** Allow access

```javascript
// In browser console on your site
console.log(navigator.userAgent);
// Should load normally without bot blocking screen
```

✅ **Pass Criteria:** Application loads normally

### Test 1.2: Suspicious User Agent
**Expected:** Block or flag

```bash
# Using curl with bot-like user agent
curl -H "User-Agent: curl/7.64.1" https://your-site.com
```

✅ **Pass Criteria:** Bot detection activates (check logs)

### Test 1.3: Rapid Requests (Bot Pattern)
**Expected:** Rate limit triggers

```javascript
// In browser console
for(let i = 0; i < 50; i++) {
  fetch('/');
}
```

✅ **Pass Criteria:** Requests blocked after threshold

---

## 2️⃣ CAPTCHA Testing (10 minutes)

### Test 2.1: Sign Up with CAPTCHA
1. Navigate to `/auth` (sign up form)
2. Fill in email/password
3. Verify CAPTCHA appears
4. Complete CAPTCHA challenge
5. Submit form

✅ **Pass Criteria:** 
- CAPTCHA widget loads
- Cannot submit without completing CAPTCHA
- Successful sign-up after CAPTCHA completion

### Test 2.2: Password Reset with CAPTCHA
1. Navigate to password reset form
2. Enter email
3. Complete CAPTCHA
4. Request reset

✅ **Pass Criteria:** CAPTCHA required before reset email sent

### Test 2.3: CAPTCHA Bypass Attempt
```javascript
// Try to bypass CAPTCHA (should fail)
fetch('/api/signup', {
  method: 'POST',
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'TestPass123!',
    captchaToken: 'fake-token'
  })
});
```

✅ **Pass Criteria:** Request rejected with CAPTCHA error

---

## 3️⃣ Progressive Rate Limiting Testing (15 minutes)

### Test 3.1: First Failed Login (No Delay)
1. Navigate to `/auth`
2. Enter wrong password
3. Click sign in
4. Note response time

✅ **Pass Criteria:** Immediate response (~500ms)

### Test 3.2: 3rd-5th Failed Login (2s Delay)
1. Enter wrong password again (3 more times)
2. Note response time increases

✅ **Pass Criteria:** 2-second delay before response

### Test 3.3: 5th-8th Failed Login (5s Delay)
1. Enter wrong password again (3 more times)
2. Note response time increases

✅ **Pass Criteria:** 5-second delay before response

### Test 3.4: 10+ Failed Logins (Full Block)
1. Enter wrong password 10+ times
2. Account should be locked

✅ **Pass Criteria:** 
- Account locked for 30 minutes
- Error message: "Too many failed attempts"
- Security alert created

### Test 3.5: Verify in Database
```sql
-- Check rate limits were recorded
SELECT * FROM auth_rate_limits 
WHERE identifier LIKE '%test@example.com%'
ORDER BY last_attempt DESC;

-- Check security events logged
SELECT * FROM security_events 
WHERE event_type = 'failed_login'
ORDER BY created_at DESC 
LIMIT 10;
```

✅ **Pass Criteria:** Records exist showing failed attempts

---

## 4️⃣ Device Fingerprinting Testing (10 minutes)

### Test 4.1: First Login (New Device)
1. Login from browser
2. Check device fingerprint was created

```sql
-- Verify fingerprint created
SELECT * FROM device_fingerprints 
WHERE user_id = 'your-user-id'
ORDER BY first_used DESC;
```

✅ **Pass Criteria:** New fingerprint record created

### Test 4.2: Return Login (Trusted Device)
1. Logout and login again from same browser
2. Should recognize device

✅ **Pass Criteria:** No device trust prompt, uses existing fingerprint

### Test 4.3: Login from Different Browser (New Device)
1. Open incognito/different browser
2. Login with same account
3. Should create new fingerprint

✅ **Pass Criteria:** 
- New fingerprint created
- User may see device trust prompt
- Both fingerprints exist in database

### Test 4.4: Verify Fingerprint Uniqueness
```sql
-- Check fingerprints are unique
SELECT 
  fingerprint_hash,
  device_name,
  trusted,
  last_used
FROM device_fingerprints
WHERE user_id = 'your-user-id'
ORDER BY last_used DESC;
```

✅ **Pass Criteria:** Each browser has unique fingerprint_hash

---

## 5️⃣ Automated Security Monitoring Testing (10 minutes)

### Test 5.1: Verify Cron Job Running
```sql
-- Check recent job runs
SELECT * FROM cron.job_run_details 
WHERE jobname = 'auto-security-monitoring'
ORDER BY start_time DESC 
LIMIT 5;
```

✅ **Pass Criteria:** 
- Job runs every 5 minutes
- Status = 'succeeded'
- No error messages

### Test 5.2: Trigger Security Alert
1. Perform 15+ failed logins from same IP
2. Wait 5 minutes for cron to run
3. Check security alerts

```sql
-- Check alerts created
SELECT * FROM security_alerts 
WHERE alert_type = 'excessive_failed_logins'
ORDER BY created_at DESC;
```

✅ **Pass Criteria:** Alert created with correct details

### Test 5.3: Verify Auto-Blocking
```sql
-- Check IP was auto-blocked
SELECT * FROM blocked_ips 
WHERE block_type = 'automated'
ORDER BY blocked_at DESC;
```

✅ **Pass Criteria:** IP blocked automatically after threshold

### Test 5.4: Test Blocked IP Access
1. Note your IP from blocked_ips table
2. Try to access site from that IP
3. Should be blocked

✅ **Pass Criteria:** Access denied with rate limit error

---

## 6️⃣ Data Encryption Testing (10 minutes)

### Test 6.1: Test Encryption Functions
```sql
-- Test encrypt/decrypt cycle
DO $$
DECLARE
  v_test_data TEXT := 'Sensitive Information 123';
  v_user_id UUID := gen_random_uuid();
  v_encrypted TEXT;
  v_decrypted TEXT;
BEGIN
  -- Encrypt
  SELECT encrypt_profile_data(v_test_data, v_user_id) INTO v_encrypted;
  RAISE NOTICE 'Encrypted: %', v_encrypted;
  
  -- Verify it's actually encrypted (different from original)
  IF v_encrypted = v_test_data THEN
    RAISE EXCEPTION 'Encryption failed - data unchanged';
  END IF;
  
  -- Decrypt
  SELECT decrypt_profile_data(v_encrypted, v_user_id) INTO v_decrypted;
  RAISE NOTICE 'Decrypted: %', v_decrypted;
  
  -- Verify matches original
  IF v_decrypted = v_test_data THEN
    RAISE NOTICE '✅ Encryption/Decryption test PASSED';
  ELSE
    RAISE EXCEPTION '❌ Decryption failed - data mismatch';
  END IF;
END $$;
```

✅ **Pass Criteria:** Test passes with matching data

### Test 6.2: Test PII Anonymization
```sql
-- Test anonymization for analytics
SELECT 
  'test@example.com' as original,
  anonymize_pii_for_analytics('test@example.com') as anonymized,
  hash_pii('test@example.com') as hashed;
```

✅ **Pass Criteria:** 
- Anonymized starts with 'anon_'
- Hashed is 64-char hex string
- Both different from original

### Test 6.3: Test Data Cleanup (Manual Trigger)
```sql
-- Manually trigger cleanup
SELECT cleanup_old_sensitive_data();

-- Check notices for deletion counts
```

✅ **Pass Criteria:** Function runs without errors

---

## 7️⃣ RLS Policy Testing (10 minutes)

### Test 7.1: User Can Only See Own Data
```sql
-- As regular user (not admin)
SELECT * FROM profiles WHERE user_id != auth.uid();
```

✅ **Pass Criteria:** Returns 0 rows (can't see others' data)

### Test 7.2: Admin Can See All Data
```sql
-- As admin user
SELECT COUNT(*) FROM profiles;
SELECT COUNT(*) FROM applications;
SELECT COUNT(*) FROM security_events;
```

✅ **Pass Criteria:** Returns all rows

### Test 7.3: Public Can Access Public Data Only
```sql
-- From anonymous/public context
SELECT * FROM company_profiles_public LIMIT 10;
```

✅ **Pass Criteria:** Returns public data without contact info

### Test 7.4: Sensitive Tables Are Protected
```sql
-- Try to access sensitive data as regular user
SELECT * FROM api_access_logs; -- Should fail
SELECT * FROM security_events; -- Should fail
SELECT * FROM auth_rate_limits; -- Should fail
```

✅ **Pass Criteria:** All queries return 0 rows or error

---

## 8️⃣ Security Dashboard Testing (5 minutes)

### Test 8.1: Access Dashboard
1. Login as admin
2. Navigate to `/admin`
3. Go to Security Monitoring section

✅ **Pass Criteria:** 
- Dashboard loads without errors
- All metrics display
- Charts render

### Test 8.2: Verify Metrics Accuracy
```sql
-- Count failed logins in DB
SELECT COUNT(*) FROM security_events 
WHERE event_type = 'failed_login' 
AND created_at > now() - interval '24 hours';

-- Compare with dashboard display
```

✅ **Pass Criteria:** Dashboard numbers match database counts

### Test 8.3: Test Alert Display
1. Check "Recent Alerts" section
2. Verify recent security alerts appear
3. Check alert details

✅ **Pass Criteria:** Alerts display with correct timestamps and details

---

## 9️⃣ Performance Testing (10 minutes)

### Test 9.1: Login Performance
```javascript
// Measure login time
const start = performance.now();
await supabase.auth.signInWithPassword({
  email: 'test@example.com',
  password: 'password'
});
const end = performance.now();
console.log(`Login took ${end - start}ms`);
```

✅ **Pass Criteria:** < 1000ms for normal login

### Test 9.2: Page Load with Security Checks
```javascript
// Measure page load with bot detection
const start = performance.now();
// Load homepage
const end = performance.now();
console.log(`Page load took ${end - start}ms`);
```

✅ **Pass Criteria:** < 2000ms for initial load

### Test 9.3: Database Query Performance
```sql
-- Check security queries are indexed
EXPLAIN ANALYZE
SELECT * FROM security_events 
WHERE created_at > now() - interval '1 day'
ORDER BY created_at DESC 
LIMIT 100;
```

✅ **Pass Criteria:** Query time < 100ms

---

## 🎯 Final Testing Checklist

### Security Features
- [ ] Bot detection blocks suspicious traffic
- [ ] CAPTCHA required on sign-up and password reset
- [ ] Progressive rate limiting delays appear
- [ ] Account locks after 10+ failed attempts
- [ ] Device fingerprints are unique per device
- [ ] Trusted devices recognized on return

### Automated Systems
- [ ] Auto-security-monitoring cron runs every 5 minutes
- [ ] Daily cleanup cron runs at 2 AM
- [ ] Security alerts created for threats
- [ ] IPs auto-blocked after threshold
- [ ] Old data cleaned up automatically

### Data Protection
- [ ] Encryption/decryption works correctly
- [ ] PII anonymized in analytics
- [ ] Sensitive data not accessible to non-admins
- [ ] RLS policies block unauthorized access
- [ ] Audit logs track all security events

### Dashboard & Monitoring
- [ ] Security dashboard accessible to admins
- [ ] Metrics display accurately
- [ ] Alerts shown in real-time
- [ ] Performance metrics acceptable

---

## 🐛 Common Issues & Solutions

### Issue: CAPTCHA doesn't load
**Solution:** Check browser console for errors, verify Cloudflare Turnstile script loaded

### Issue: Rate limiting not working
**Solution:** Verify `check_auth_rate_limit_progressive` function exists and is callable

### Issue: Cron jobs not running
**Solution:** Check `pg_cron` and `pg_net` extensions are enabled

### Issue: Encryption returns NULL
**Solution:** Verify encryption salts are configured in database settings

### Issue: Dashboard shows incorrect metrics
**Solution:** Check RLS policies allow admin access to security tables

---

## 📊 Testing Results Template

```markdown
# Security Testing Results - [Date]

## Test Summary
- Total Tests: 40+
- Passed: ___
- Failed: ___
- Skipped: ___

## Failed Tests (if any)
1. [Test Name]: [Reason] - [Action Required]

## Performance Metrics
- Login Time: ___ ms
- Page Load Time: ___ ms
- Database Query Time: ___ ms

## Security Score: ___/10

## Recommendations:
1. ___
2. ___

## Sign-off:
Tested by: ___
Date: ___
```

---

**Status:** Ready for Testing  
**Time Required:** 45-60 minutes  
**Next:** Document results and proceed to Phase 7
