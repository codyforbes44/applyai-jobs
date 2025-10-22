# Phase 6: Security Settings Implementation Guide

## Overview
This phase addresses security configuration settings that require manual changes in the Supabase dashboard. These settings cannot be automated through migrations but are critical for production security.

## Current Status
Based on the latest security linter results, there are **2 security warnings** that need to be addressed:

### 1. ⚠️ Leaked Password Protection (DISABLED)
**Risk Level:** WARN  
**Impact:** Users could register with passwords that have been exposed in data breaches  
**Status:** Currently disabled

### 2. ⚠️ Postgres Version Security Patches
**Risk Level:** WARN  
**Impact:** Missing security patches could leave database vulnerable  
**Status:** Outdated version detected

---

## Implementation Instructions

### Step 1: Enable Leaked Password Protection

**What it does:**
- Checks user passwords against the HaveIBeenPwned database
- Prevents users from using passwords that have been exposed in data breaches
- Adds an extra layer of account security

**How to enable:**

1. **Navigate to Supabase Dashboard**
   - Go to: https://supabase.com/dashboard/project/shfmhmreawwfjbaeiogp/auth/providers

2. **Access Auth Settings**
   - Click on "Authentication" in the left sidebar
   - Select "Providers" tab
   - Scroll to "Email" provider settings

3. **Enable Password Protection**
   - Find "Password requirements" section
   - Toggle **"Check for breached passwords"** to ON
   - Click "Save" to apply changes

4. **Verify Configuration**
   ```bash
   # Test with a known breached password (should fail)
   # Example: "password123" will be rejected
   ```

**Documentation:**
- [Supabase Password Security Guide](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)

---

### Step 2: Upgrade Postgres Version

**What it includes:**
- Latest security patches
- Performance improvements
- Bug fixes

**How to upgrade:**

⚠️ **IMPORTANT:** Schedule this during a maintenance window as it requires database downtime.

1. **Review Current Version**
   - Navigate to: https://supabase.com/dashboard/project/shfmhmreawwfjbaeiogp/settings/infrastructure
   - Note your current Postgres version

2. **Plan Maintenance Window**
   - Choose a low-traffic period (e.g., 2-4 AM)
   - Notify users if necessary
   - Estimate downtime: 15-30 minutes (varies by database size)

3. **Backup Database**
   - Create a manual backup before upgrading
   - Go to: https://supabase.com/dashboard/project/shfmhmreawwfjbaeiogp/database/backups
   - Click "Create backup now"
   - Wait for backup to complete

4. **Perform Upgrade**
   - Go to Settings → Infrastructure
   - Click "Upgrade" next to Postgres version
   - Follow the prompts
   - Wait for upgrade to complete

5. **Post-Upgrade Verification**
   ```sql
   -- Verify new version
   SELECT version();
   
   -- Check all functions are working
   SELECT proname, pg_get_function_arguments(oid) 
   FROM pg_proc 
   WHERE proname = 'has_role' 
   AND pronamespace = 'public'::regnamespace;
   
   -- Test authentication
   -- Try logging into the app
   
   -- Verify edge functions
   -- Test key API endpoints
   ```

**Documentation:**
- [Supabase Platform Upgrade Guide](https://supabase.com/docs/guides/platform/upgrading)

---

## Verification Checklist

After implementing both changes, verify everything is working:

### Authentication Tests
- [ ] New user registration works
- [ ] Password with known breach is rejected (e.g., "password123")
- [ ] Strong password is accepted
- [ ] Login works with existing accounts
- [ ] Password reset flow works

### Database Tests
- [ ] All queries execute successfully
- [ ] RLS policies work correctly
- [ ] Edge functions operate normally
- [ ] No errors in Postgres logs

### Application Tests
- [ ] Admin dashboard loads and functions
- [ ] Job listings display correctly
- [ ] Interview system works
- [ ] User profiles can be updated
- [ ] All protected routes work for admin users

### Security Scan
Run the security linter to verify improvements:
```bash
# In your development environment
# The linter should now show 0 warnings related to:
# - Leaked password protection
# - Postgres version
```

---

## Timeline

**Recommended Schedule:**

1. **Leaked Password Protection** (No downtime)
   - Can be enabled immediately
   - Takes effect for new registrations/password changes
   - Duration: 5 minutes

2. **Postgres Upgrade** (Requires maintenance window)
   - Schedule for low-traffic period
   - Allocate 30-60 minute maintenance window
   - Actual downtime: typically 15-30 minutes

**Total estimated time:** 1 hour (including testing)

---

## Rollback Plan

### If Issues Occur with Password Protection:
1. Navigate back to Auth settings
2. Toggle "Check for breached passwords" to OFF
3. No data loss or downtime

### If Issues Occur with Postgres Upgrade:
1. Contact Supabase support immediately
2. They can restore from the backup you created
3. Provide backup timestamp for faster recovery

---

## Post-Implementation

### Documentation Updates
- [ ] Update README.md with new security features
- [ ] Add to security documentation
- [ ] Update deployment checklist

### Monitoring
- [ ] Monitor error logs for 24 hours post-upgrade
- [ ] Check user feedback for authentication issues
- [ ] Verify edge function performance metrics

### Team Communication
- [ ] Notify team of completed security improvements
- [ ] Share any issues encountered and solutions
- [ ] Document any configuration changes made

---

## Expected Improvements

After completing Phase 6:

✅ **Enhanced Password Security**
- Users protected from using breached passwords
- Reduced risk of account compromises
- Better compliance with security best practices

✅ **Up-to-Date Database**
- Latest security patches applied
- Improved performance and stability
- Better compatibility with new features

✅ **Production-Ready Security**
- 0 critical security warnings
- All linter checks passing
- Ready for production deployment

---

## Support Resources

### Supabase Support
- Dashboard: https://supabase.com/dashboard/support
- Discord: https://discord.supabase.com
- Email: support@supabase.io

### Documentation
- [Auth Security Best Practices](https://supabase.com/docs/guides/auth/auth-deep-dive/auth-deep-dive-jwts)
- [Database Security](https://supabase.com/docs/guides/database/database-advisors)
- [Production Checklist](https://supabase.com/docs/guides/platform/going-into-prod)

---

## Completion Criteria

Phase 6 is complete when:

1. ✅ Leaked password protection is enabled
2. ✅ Postgres version is up to date
3. ✅ All verification tests pass
4. ✅ Security linter shows 0 warnings
5. ✅ Documentation is updated
6. ✅ Team is notified

**Status:** Ready for implementation  
**Priority:** Medium (should be done before production launch)  
**Estimated completion:** 1-2 hours including testing
