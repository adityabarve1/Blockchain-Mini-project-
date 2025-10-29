# Email Mismatch Debug Guide

## Problem
"Account exists but no authentication record found" even though data IS in user_auth table.

## Root Cause
The email in `user_auth` doesn't **exactly match** the email in `user_profiles`.

Common issues:
- ❌ Case mismatch: `JohnDoe@Example.com` vs `johndoe@example.com`
- ❌ Extra spaces: `"john@example.com "` (space at end)
- ❌ Different email: `john@example.com` vs `johndoe@example.com`

## How to Debug

### Step 1: Check Exact Email Values

**Go to Supabase Dashboard** → **SQL Editor**

**Run this query:**
```sql
-- Check user_profiles email
SELECT 
    'user_profiles' as table_name,
    email,
    LENGTH(email) as email_length,
    ethereum_address
FROM user_profiles 
WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';

-- Check user_auth email
SELECT 
    'user_auth' as table_name,
    email,
    LENGTH(email) as email_length
FROM user_auth
LIMIT 5;
```

**Look for:**
- Different email addresses
- Different lengths (indicates extra spaces)
- Different casing

### Step 2: Compare Side by Side

```sql
SELECT 
    p.email as profile_email,
    a.email as auth_email,
    LENGTH(p.email) as profile_length,
    LENGTH(a.email) as auth_length,
    CASE 
        WHEN p.email = a.email THEN '✓ Exact Match'
        WHEN LOWER(p.email) = LOWER(a.email) THEN '⚠ Case Mismatch'
        ELSE '✗ Different Emails'
    END as status
FROM user_profiles p
FULL OUTER JOIN user_auth a ON LOWER(TRIM(p.email)) = LOWER(TRIM(a.email))
WHERE p.ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

### Step 3: Browser Console Debug

After updating the login code, refresh and try logging in. Check console:

```
=== Login Attempt ===
Connected account: 0x40dffd38...
Email (raw): JohnDoe@Example.com
Email (lowercase): johndoe@example.com
Email (trimmed lowercase): johndoe@example.com
Auth query result: { found: false, error: null, data: null }
No user found with this email in user_auth table
Profile check: { email: 'JohnDoe@Example.com', ethereum_address: '0x40d...' }
Emails in user_auth table: [{ email: 'john@example.com' }]
Looking for email: johndoe@example.com
```

This shows:
- What email you're entering
- What email is in user_profiles
- What emails are in user_auth
- Which one doesn't match

## Solutions

### Solution 1: Fix Email in user_auth (Recommended)

**Update user_auth to match user_profiles email (lowercase):**

```sql
-- First check what's there
SELECT email FROM user_auth;

-- Update to lowercase version
UPDATE user_auth 
SET email = LOWER(TRIM(email))
WHERE email = 'YOUR_CURRENT_EMAIL';

-- Verify
SELECT email FROM user_auth;
```

### Solution 2: Fix Email in user_profiles

**Update user_profiles to match user_auth:**

```sql
UPDATE user_profiles 
SET email = 'john@example.com'  -- exact email from user_auth
WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

### Solution 3: Fix Both to Lowercase

**Safest - make both lowercase:**

```sql
-- Fix user_auth
UPDATE user_auth 
SET email = LOWER(TRIM(email));

-- Fix user_profiles  
UPDATE user_profiles 
SET email = LOWER(TRIM(email));

-- Verify they match now
SELECT 
    p.email as profile_email,
    a.email as auth_email,
    p.email = a.email as exact_match
FROM user_profiles p
JOIN user_auth a ON p.email = a.email
WHERE p.ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

### Solution 4: Delete and Re-insert

**If emails are completely different:**

```sql
-- Check what's there
SELECT email FROM user_auth;
SELECT email FROM user_profiles WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';

-- Delete old auth record
DELETE FROM user_auth WHERE email = 'OLD_EMAIL';

-- Insert new one matching user_profiles
INSERT INTO user_auth (email, password)
SELECT email, 'your_password'
FROM user_profiles 
WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

## Common Scenarios

### Scenario 1: Case Mismatch
```
user_profiles: JohnDoe@Example.com
user_auth:     johndoe@example.com
```

**Fix:**
```sql
UPDATE user_profiles 
SET email = LOWER(email);
```

### Scenario 2: Extra Spaces
```
user_auth: "john@example.com " (space at end)
```

**Fix:**
```sql
UPDATE user_auth 
SET email = TRIM(email);
```

### Scenario 3: Completely Different Emails
```
user_profiles: johndoe@example.com
user_auth:     john@gmail.com
```

**Fix:** Decide which email is correct, update the other table

## After Fixing

1. ✅ Refresh your app
2. ✅ Try logging in
3. ✅ Check browser console - should show:
```
Auth query result: { found: true, ... }
✓ Password verified
```

## Prevention

To prevent this in future registrations:

### Normalize Email in Registration.tsx

Update registration to always use lowercase, trimmed emails:

```typescript
const normalizedEmail = formData.email.trim().toLowerCase();

// Use normalizedEmail everywhere:
await supabase.from('user_auth').insert([{
  email: normalizedEmail,
  password: formData.password
}]);

await supabase.from('user_profiles').insert([{
  email: normalizedEmail,
  ...
}]);
```

## Quick Fix Commands

### Check Current State:
```sql
SELECT 'Profiles' as source, email FROM user_profiles WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7'
UNION ALL
SELECT 'Auth' as source, email FROM user_auth;
```

### Fix All Emails:
```sql
UPDATE user_auth SET email = LOWER(TRIM(email));
UPDATE user_profiles SET email = LOWER(TRIM(email));
```

### Verify Fix:
```sql
SELECT COUNT(*) as matching_records
FROM user_profiles p
JOIN user_auth a ON p.email = a.email
WHERE p.ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
-- Should return 1
```

## Summary

**Problem**: Emails don't match exactly between tables
**Solution**: Make them match (lowercase and trimmed)
**Time**: 1 minute with SQL

**Run this now:**
```sql
-- See what's different
SELECT 
    p.email as profile_email,
    a.email as auth_email
FROM user_profiles p
FULL OUTER JOIN user_auth a ON p.email = a.email
WHERE p.ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';

-- Fix them both
UPDATE user_auth SET email = LOWER(TRIM(email));
UPDATE user_profiles SET email = LOWER(TRIM(email));
```

Then try logging in again!
