# Company Profiles Security Documentation

## Security Issue Fixed: Contact Information Harvesting

### Issue Description
Company contact information (emails and phone numbers) could potentially be harvested by competitors or spammers through public access to the company_profiles table.

### Security Measures Implemented

#### 1. Data Segregation
- **Public View**: `company_profiles_public` - Excludes all contact information
- **Main Table**: `company_profiles` - Protected by strict RLS policies

#### 2. Row Level Security (RLS) Policies
- **Own Profile Access**: Users can view their complete profile including contact info
- **Admin/HR Access**: Admins and HR can view all profiles including contact info  
- **Public Access**: Only through the secure view without contact information

#### 3. Secure Access Function
- `get_public_company_profiles_secure()` - Rate-limited public access
- Built-in IP-based rate limiting (50 requests/hour)
- Audit logging for all access attempts
- Hard limit of 50 results per query

#### 4. Monitoring & Alerts
- All public access attempts are logged with IP and user agent
- Suspicious activity detection (>20 requests in 5 minutes)
- Automatic alerts to `data_protection_audit` table

### Developer Guidelines

#### ✅ Safe Usage (DO)
```sql
-- Use the secure public function
SELECT * FROM get_public_company_profiles_secure(20, 0, '192.168.1.1');

-- Use the public view for general display
SELECT * FROM company_profiles_public WHERE industry = 'Technology';
```

#### ❌ Unsafe Usage (DON'T)
```sql
-- Never directly query the main table for public data
SELECT * FROM company_profiles; -- This exposes contact information!

-- Never expose contact fields in public APIs
SELECT contact_email, contact_phone FROM company_profiles; -- FORBIDDEN
```

#### Protected Fields
These fields are **NEVER** exposed in public access:
- `contact_email`
- `contact_phone`

#### Available Public Fields
- `id`, `company_name`, `description`, `industry`
- `location`, `website`, `logo_url`, `company_size`
- `founded_year`, `culture_description`, `benefits`
- `created_at`, `updated_at`

### Compliance
This implementation ensures:
- **GDPR Compliance**: Contact information properly protected
- **Anti-Scraping**: Rate limiting and monitoring prevent data harvesting
- **Audit Trail**: All access attempts logged for security monitoring
- **Principle of Least Privilege**: Public users only see non-sensitive data

### Monitoring
Check these tables for security monitoring:
- `company_profile_access_log` - All access attempts
- `data_protection_audit` - Security alerts and violations
- `api_access_logs` - API-level access patterns