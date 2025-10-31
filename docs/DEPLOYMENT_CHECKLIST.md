# Production Deployment Checklist

## Pre-Launch Requirements

### Week 1: Critical Security ✅ COMPLETED
- [x] Fix Supabase Security Definer View issues
- [x] Ensure all functions have fixed search_path
- [x] Create production monitoring tables
- [x] Set up error logging infrastructure
- [ ] **MANUAL REQUIRED**: Enable Leaked Password Protection in Supabase Dashboard
  - Navigate to: https://supabase.com/dashboard/project/shfmhmreawwfjbaeiogp/auth/providers
  - Enable "Check for breached passwords"
  - Test with known breached password
- [ ] **MANUAL REQUIRED**: Upgrade Postgres to latest version
  - Navigate to: https://supabase.com/dashboard/project/shfmhmreawwfjbaeiogp/settings/infrastructure
  - Schedule maintenance window (recommended: 2-4 AM)
  - Create manual backup before upgrade
  - Perform upgrade
  - Run verification tests

### Week 2: Monitoring & Analytics
- [x] Create analytics service infrastructure
- [x] Create error monitoring service
- [x] Set up database tables for tracking
- [ ] **ACTION REQUIRED**: Connect to Analytics Service
  - Option 1: Google Analytics 4
    - Create GA4 property
    - Add measurement ID to `src/utils/analyticsService.ts`
    - Update privacy policy with GA4 disclosure
  - Option 2: Plausible Analytics (Privacy-friendly)
    - Sign up at https://plausible.io
    - Add script tag to index.html
    - Update analyticsService.ts integration
  - Option 3: Self-hosted analytics
    - Deploy Umami or Matomo
    - Configure connection in analyticsService.ts

- [ ] **ACTION REQUIRED**: Connect to Error Monitoring
  - Option 1: Sentry
    - Create account at https://sentry.io
    - Install @sentry/react package
    - Add DSN to `src/utils/errorMonitoring.ts`
  - Option 2: Rollbar
    - Create account at https://rollbar.com
    - Configure integration in errorMonitoring.ts
  - Option 3: Self-hosted alternative
    - Deploy GlitchTip or similar
    - Configure connection

- [ ] Set up monitoring dashboards
  - Create Supabase dashboard for metrics
  - Set up alerts for critical errors
  - Configure uptime monitoring (UptimeRobot, Pingdom, etc.)
  - Set up performance monitoring

### Week 3: Testing & Validation
- [ ] **Security Testing**
  - [ ] Test rate limiting under load
  - [ ] Verify all RLS policies work correctly
  - [ ] Test for SQL injection vulnerabilities
  - [ ] Test for XSS vulnerabilities
  - [ ] Verify CORS configuration
  - [ ] Test API key security
  - [ ] Verify session timeout works
  - [ ] Test password reset flow
  - [ ] Verify MFA functionality
  - [ ] Test file upload security

- [ ] **Performance Testing**
  - [ ] Run Lighthouse audit (target: >90 all metrics)
  - [ ] Measure Core Web Vitals
  - [ ] Test with slow 3G connection
  - [ ] Load test with 100+ concurrent users
  - [ ] Verify edge function response times (<500ms)
  - [ ] Check database query performance
  - [ ] Test image loading optimization
  - [ ] Verify bundle size (<500KB initial)

- [ ] **User Flow Testing**
  - [ ] Job seeker registration → profile → application flow
  - [ ] Employer registration → job posting → review flow
  - [ ] Voice interview complete flow
  - [ ] Payment processing (if applicable)
  - [ ] Email notifications
  - [ ] Password reset flow
  - [ ] MFA setup and verification
  - [ ] Mobile responsive testing on real devices
  - [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)

### Week 4: Legal & Compliance
- [x] Privacy Policy created
- [x] Terms of Service created
- [x] Cookie consent banner created
- [x] AI disclosure notices added
- [ ] **CRITICAL**: Legal review by attorney
  - [ ] Have Privacy Policy reviewed by lawyer
  - [ ] Have Terms of Service reviewed by lawyer
  - [ ] Verify AI disclosure compliance
  - [ ] Check employment law compliance
  - [ ] Review liability limitations

- [ ] **CRITICAL**: Update Contact Information
  - [ ] Replace placeholder email in Privacy Policy
  - [ ] Replace placeholder email in Terms of Service
  - [ ] Add physical business address (legally required)
  - [ ] Update Footer contact information
  - [ ] Set up legal@yourdomain.com email
  - [ ] Set up support@yourdomain.com email
  - [ ] Configure email forwarding

- [ ] **Data Processing Agreements (DPAs)**
  - [ ] Sign DPA with OpenAI
  - [ ] Sign DPA with Anthropic
  - [ ] Sign DPA with ElevenLabs
  - [ ] Verify Supabase DPA is in place
  - [ ] Document all third-party data processing

- [ ] **Cookie Consent Implementation**
  - [ ] Test cookie banner on all pages
  - [ ] Verify analytics respect consent choices
  - [ ] Document cookie usage
  - [ ] Add cookie policy page (if needed)
  - [ ] Test GDPR compliance

## Production Environment Configuration

### Environment Variables
```bash
# Verify these are set correctly in production
NODE_ENV=production
VITE_SUPABASE_URL=https://shfmhmreawwfjbaeiogp.supabase.co
VITE_SUPABASE_ANON_KEY=[verified]
```

### Supabase Secrets (Edge Functions)
All secrets are configured. Verify they're correct:
- OPENAI_API_KEY
- ANTHROPIC_API_KEY
- ELEVENLABS_API_KEY
- ELEVENLABS_AGENT_ID
- ELEVENLABS_WEBHOOK_SECRET
- LOVABLE_API_KEY
- SUPABASE_SERVICE_ROLE_KEY

### CDN & Asset Optimization
- [ ] Enable Cloudflare or similar CDN
- [ ] Configure caching headers
- [ ] Enable Brotli compression
- [ ] Optimize images (WebP format)
- [ ] Minify JavaScript and CSS
- [ ] Enable HTTP/2 or HTTP/3

### Security Headers
Headers are configured in `public/_headers` and `src/utils/securityHeaders.ts`:
- [x] Content-Security-Policy
- [x] X-Frame-Options
- [x] X-Content-Type-Options
- [x] Referrer-Policy
- [x] Permissions-Policy
- [ ] Verify HSTS is working (check browser dev tools)

### SSL/TLS
- [ ] Verify SSL certificate is valid
- [ ] Test SSL Labs score (target: A+)
- [ ] Enable HSTS preloading
- [ ] Verify all resources load over HTTPS

### Monitoring Setup
- [ ] Create uptime monitoring (check every 1-5 minutes)
- [ ] Set up error rate alerts (>1% error rate)
- [ ] Configure performance alerts (>2s response time)
- [ ] Set up database monitoring
- [ ] Create on-call schedule
- [ ] Document incident response procedures

## Launch Day Procedures

### Pre-Launch (1 day before)
1. **Final backup**
   - Export full database backup
   - Export all configuration
   - Document current state

2. **Verification**
   - Run all automated tests
   - Perform manual smoke tests
   - Verify all monitoring is active
   - Check all email templates

3. **Communication**
   - Prepare launch announcement
   - Brief support team
   - Set up emergency contacts
   - Prepare rollback plan

### Launch Day
1. **Deploy**
   - Deploy to production
   - Verify deployment successful
   - Check all edge functions deployed
   - Test critical user flows

2. **Monitor**
   - Watch error logs for 2 hours
   - Monitor performance metrics
   - Check user feedback
   - Be ready to rollback if needed

3. **Communication**
   - Send launch announcement
   - Monitor social media
   - Respond to user feedback
   - Update status page

### Post-Launch (First Week)
- [ ] Daily monitoring of error logs
- [ ] Review analytics data
- [ ] Collect user feedback
- [ ] Fix critical bugs immediately
- [ ] Schedule follow-up improvements
- [ ] Document lessons learned

## Rollback Procedure
If critical issues are found:
1. Immediately notify team
2. Switch to maintenance mode
3. Restore database from backup
4. Deploy previous version
5. Investigate issue
6. Fix and re-deploy when ready

## Support & Incident Response

### Priority Levels
- **P0 (Critical)**: Service down, data breach - Response: Immediate
- **P1 (High)**: Major features broken - Response: <1 hour
- **P2 (Medium)**: Minor features broken - Response: <4 hours
- **P3 (Low)**: Cosmetic issues - Response: <24 hours

### Incident Response Steps
1. Acknowledge incident
2. Assess severity
3. Notify stakeholders
4. Investigate and fix
5. Post-mortem within 48 hours
6. Document and prevent recurrence

## Compliance & Certifications

### Current Status
- [x] Basic security measures in place
- [x] Privacy policy published
- [x] Terms of service published
- [ ] GDPR compliance verified
- [ ] CCPA compliance verified
- [ ] SOC 2 Type I (in progress)

### Future Goals
- [ ] SOC 2 Type II certification
- [ ] ISO 27001 certification
- [ ] HIPAA compliance (if handling health data)
- [ ] Annual security audit by third party

## Documentation Requirements
- [x] Technical documentation complete
- [x] Security documentation complete
- [ ] User documentation (help articles)
- [ ] API documentation (if public API)
- [ ] Admin user guide
- [ ] Disaster recovery plan

## Sign-off

I confirm that:
- [ ] All critical security issues are resolved
- [ ] Legal review is complete
- [ ] Contact information is updated
- [ ] Monitoring is configured
- [ ] Emergency procedures are documented
- [ ] Team is trained and ready

**Signed**: _________________________ **Date**: _____________

**Legal Review**: _________________________ **Date**: _____________

---

## Quick Reference

**Project ID**: shfmhmreawwfjbaeiogp
**Supabase URL**: https://shfmhmreawwfjbaeiogp.supabase.co
**Supabase Dashboard**: https://supabase.com/dashboard/project/shfmhmreawwfjbaeiogp

**Emergency Contacts**:
- Technical Lead: [TO BE FILLED]
- Legal Counsel: [TO BE FILLED]
- Security Contact: [TO BE FILLED]
