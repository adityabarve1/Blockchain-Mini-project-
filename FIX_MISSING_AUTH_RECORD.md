# Fix: Add Missing Authentication Record to Supabase

## Problem
Login shows: "Account exists but no authentication record found"

## What This Means

✅ **user_profiles** table HAS your record (email, address, role, etc.)
❌ **user_auth** table is MISSING your credentials (email, password)

This happened because:
1. Blockchain registration succeeded
2. user_profiles was saved successfully
3. user_auth save failed or was skipped (network timeout, error, etc.)

## Quick Fix - Add Auth Record Manually

### Step 1: Go to Supabase Dashboard

1. **Open**: https://supabase.com/dashboard/project/ptsuhqxndrmpqbjqtkyu
2. **Click**: "Table Editor" (left sidebar)
3. **Select**: `user_auth` table

### Step 2: Insert Your Credentials

1. **Click**: "+ Insert row" (or "Insert" button at top)
2. **Fill in**:
   - `email`: Your email address (exactly as you used in registration)
   - `password`: Your password (exactly as you want to use for login)
3. **Click**: "Save" or "Insert"

**Example:**
```
email: youremail@example.com
password: yourpassword123
```

### Step 3: Verify It Was Added

**Run this query in SQL Editor:**
```sql
SELECT * FROM user_auth WHERE email = 'youremail@example.com';
```

Should show one row with your email and password.

### Step 4: Try Logging In Again

1. **Refresh your app** (or close the error)
2. **Go to login page**
3. **Enter your email and password**
4. **Should work now!** ✅

## Alternative: Using SQL Editor

If you prefer SQL:

### Go to SQL Editor

**Supabase Dashboard** → **SQL Editor** → **New Query**

### Run This SQL (Replace with your values):

```sql
-- Replace these values with your actual credentials
INSERT INTO user_auth (email, password)
VALUES ('youremail@example.com', 'yourpassword123');

-- Verify it was inserted
SELECT * FROM user_auth WHERE email = 'youremail@example.com';
```

### Execute

1. Click **"Run"** button
2. Should see "Success" message
3. Bottom panel shows your inserted row

## Verify Both Tables Match

### Check user_profiles:
```sql
SELECT email, ethereum_address, role, name 
FROM user_profiles 
WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

### Check user_auth:
```sql
SELECT email 
FROM user_auth 
WHERE email = 'YOUR_EMAIL_FROM_PROFILES';
```

**Make sure the emails match exactly!**

## Common Mistakes to Avoid

### ❌ Email Mismatch
```
user_profiles: JohnDoe@Example.com
user_auth:     johndoe@example.com
```
**Result**: Won't match! Use exact same email (case-sensitive)

### ❌ Extra Spaces
```
user_auth: "john@example.com " (space at end)
```
**Result**: Won't match! No spaces

### ✅ Correct - Exact Match
```
user_profiles: johndoe@example.com
user_auth:     johndoe@example.com
```

## After Adding Auth Record

Login should now work:

1. ✅ Enter email
2. ✅ Enter password
3. ✅ Password verified from user_auth
4. ✅ Profile loaded from user_profiles
5. ✅ Blockchain role checked
6. ✅ Redirected to appropriate dashboard

## If Still Not Working

### Debug with Console

**Open browser console (F12) and try login, check logs:**

```
=== Login Attempt ===
Connected account: 0x40dffd38...
Email: youremail@example.com
Auth query result: { found: true, error: null, data: {...} }
Comparing passwords...
✓ Password verified
Profile query result: { found: true, error: null }
...
```

If you see `found: false` for auth query, the record wasn't added correctly.

### Ensure Email is Lowercase

Our login converts email to lowercase:
```javascript
formData.email.toLowerCase()
```

**So in Supabase, use lowercase email:**
```sql
INSERT INTO user_auth (email, password)
VALUES ('youremail@example.com', 'yourpassword');
-- Not: YourEmail@Example.com
```

## Prevention - Fix Registration Flow

To prevent this in the future, the registration should be wrapped in a transaction or have rollback logic. But for now, manual fix works fine.

## Summary

**Problem**: Missing user_auth record
**Solution**: Manually add to Supabase
**Time**: 2 minutes

**Steps:**
1. Supabase Dashboard → Table Editor → user_auth
2. Insert row with your email and password
3. Save
4. Try login again
5. Should work! ✅

## Quick Commands

**All-in-one SQL (replace values):**
```sql
-- Add auth record
INSERT INTO user_auth (email, password)
VALUES ('your.email@example.com', 'your_password')
ON CONFLICT (email) DO NOTHING;

-- Verify both tables
SELECT 'user_auth' as table_name, email FROM user_auth WHERE email = 'your.email@example.com'
UNION ALL
SELECT 'user_profiles' as table_name, email FROM user_profiles WHERE email = 'your.email@example.com';
```

This should show 2 rows if both tables have your email.

## Expected Result After Fix

After adding the user_auth record and logging in:

```
✓ Password verified
✓ Account matches registered address  
✓ Blockchain role verified: 2
[Redirects to therapist dashboard]
```

**Go to Supabase now and add your auth record!** 🚀
