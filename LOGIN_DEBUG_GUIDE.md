# Login Issues - Database Verification Guide

## Problem
Login fails with "Invalid email or password" even though credentials are correct.

## Most Common Cause
**The user_auth table doesn't have the user's credentials.**

During registration, there might have been an issue where:
1. ✅ User was registered on blockchain
2. ✅ User profile was created in `user_profiles` table
3. ❌ User credentials were NOT saved in `user_auth` table

## Quick Check: Verify Database Records

### Step 1: Check Supabase Dashboard

1. Go to your Supabase project: https://supabase.com/dashboard
2. Select your project: `ptsuhqxndrmpqbjqtkyu`
3. Click **Table Editor** in left sidebar

### Step 2: Check user_profiles Table

1. Select `user_profiles` table
2. Look for your account: `0x40dffd38251334e6e0956d74ea88da5e704f3ff7`
3. Verify the record exists:
   - ✅ `ethereum_address`: `0x40dffd38251334e6e0956d74ea88da5e704f3ff7`
   - ✅ `email`: Your email address
   - ✅ `role`: `patient` or `therapist`
   - ✅ `name`: Your name

### Step 3: Check user_auth Table

1. Select `user_auth` table
2. Look for your email address
3. **PROBLEM**: If the email is NOT there, that's why login fails!

## Solution 1: Manually Add Auth Record in Supabase

If the user_auth record is missing:

1. **Go to user_auth table**
2. **Click "+ Insert row"**
3. **Fill in:**
   - `email`: Your exact email (lowercase)
   - `password`: Your password (same one you're trying to use)
4. **Click "Save"**
5. **Try logging in again** - should work now!

## Solution 2: Re-register with a Different Account

If you want to start fresh:

1. Create a new MetaMask account
2. Get Sepolia test ETH
3. Register properly (this time both tables should be populated)
4. Try login with the new account

## Browser Console Debugging

I've added detailed logging to the Login component. Open browser console (F12) and try logging in again. You'll see:

```javascript
=== Login Attempt ===
Connected account: 0x40dffd38251334e6e0956d74ea88da5e704f3ff7
Email: youremail@example.com
Auth query result: { found: false, error: null, data: null }
No user found with this email in user_auth table
Profile check: { email: 'youremail@example.com', ethereum_address: '0x40d...' }
```

This tells you:
- ✅ Profile exists in user_profiles
- ❌ No auth record in user_auth
- **Solution**: Manually add the auth record (Solution 1 above)

## Verify After Fix

After adding the user_auth record, the console should show:

```javascript
=== Login Attempt ===
Connected account: 0x40dffd38251334e6e0956d74ea88da5e704f3ff7
Email: youremail@example.com
Auth query result: { found: true, error: null, data: { email: '...', password: '...' } }
Comparing passwords...
✓ Password verified
✓ Account matches registered address
✓ Blockchain role verified: 1
```

Then login will succeed!

## Check Both Tables Have Same Email

Make sure the email is **exactly the same** in both tables:
- All lowercase
- No extra spaces
- Same domain

### SQL Query to Check (in Supabase SQL Editor):

```sql
-- Check user_profiles
SELECT email, ethereum_address, role 
FROM user_profiles 
WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';

-- Check user_auth
SELECT email 
FROM user_auth 
WHERE email = 'YOUR_EMAIL_HERE';

-- Find mismatches
SELECT 
  p.email as profile_email,
  p.ethereum_address,
  a.email as auth_email
FROM user_profiles p
LEFT JOIN user_auth a ON p.email = a.email
WHERE p.ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

## Prevention: Fix Registration Component

To prevent this issue in the future, the Registration component should ensure BOTH records are created successfully. The current code does this, but if there was a network error or Supabase error during registration, one might have failed.

## Manual Database Fix Steps

### Option A: Using Supabase Dashboard (Easy)

1. **Open Supabase Dashboard**
   - URL: https://supabase.com/dashboard/project/ptsuhqxndrmpqbjqtkyu

2. **Go to Table Editor** → **user_auth**

3. **Click "+ Insert row"**

4. **Enter values:**
   ```
   email: YOUR_EMAIL@example.com
   password: YOUR_PASSWORD
   ```

5. **Click "Save"**

6. **Verify by querying:**
   - Table Editor → user_auth
   - Look for your email

### Option B: Using SQL Editor (Advanced)

1. **Open SQL Editor** in Supabase

2. **Run this query** (replace with your values):
   ```sql
   INSERT INTO user_auth (email, password)
   VALUES ('your_email@example.com', 'your_password');
   ```

3. **Verify:**
   ```sql
   SELECT * FROM user_auth WHERE email = 'your_email@example.com';
   ```

## Summary

**Problem:** Login fails because `user_auth` table is missing the email/password record.

**Quick Fix:**
1. Open Supabase Dashboard
2. Go to `user_auth` table
3. Manually insert your email and password
4. Try login again - should work! ✅

**Permanent Fix:** Ensure registration completes successfully for both tables.

## Next Steps

1. **Check console logs** when you try to login
2. **Verify Supabase tables** using the SQL queries above
3. **Add missing auth record** if needed
4. **Try login again**

The detailed console logs I added will show you exactly which table has the issue.
