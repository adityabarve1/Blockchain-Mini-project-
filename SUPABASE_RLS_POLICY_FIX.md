# Fix Supabase RLS Policies for Login

## Problem
Login fails even though data exists in both tables. This is a **Row Level Security (RLS) policy** issue.

RLS policies are blocking the query from reading the `user_auth` table.

## Quick Fix - Disable RLS or Add Public SELECT Policy

### Solution 1: Add Public SELECT Policy (Recommended)

**Go to Supabase Dashboard** → **SQL Editor** → **New Query**

**Run this SQL:**

```sql
-- Enable RLS on user_auth table
ALTER TABLE user_auth ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public SELECT on user_auth" ON user_auth;
DROP POLICY IF EXISTS "Allow public INSERT on user_auth" ON user_auth;

-- Create policy to allow anyone to SELECT (read) from user_auth
CREATE POLICY "Allow public SELECT on user_auth" 
ON user_auth 
FOR SELECT 
TO public 
USING (true);

-- Create policy to allow anyone to INSERT (for registration)
CREATE POLICY "Allow public INSERT on user_auth" 
ON user_auth 
FOR INSERT 
TO public 
WITH CHECK (true);
```

### Solution 2: Also Fix user_profiles Policies

**Run this SQL too:**

```sql
-- Enable RLS on user_profiles table
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public SELECT on user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow public INSERT on user_profiles" ON user_profiles;

-- Create policy to allow anyone to SELECT
CREATE POLICY "Allow public SELECT on user_profiles" 
ON user_profiles 
FOR SELECT 
TO public 
USING (true);

-- Create policy to allow anyone to INSERT
CREATE POLICY "Allow public INSERT on user_profiles" 
ON user_profiles 
FOR INSERT 
TO public 
WITH CHECK (true);
```

### Solution 3: Quick Test - Temporarily Disable RLS

**To quickly test if RLS is the issue:**

```sql
-- Temporarily disable RLS to test
ALTER TABLE user_auth DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;
```

**Then try logging in.**

- ✅ If login works → RLS was the problem
- ❌ If still doesn't work → Different issue

**After testing, re-enable RLS:**

```sql
ALTER TABLE user_auth ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
```

Then add the policies from Solution 1 and 2.

## Complete Setup - All Policies (ALL TABLES)

**Run this complete SQL to set up all policies correctly:**

```sql
-- ============================================
-- USER_AUTH TABLE POLICIES
-- ============================================

-- Enable RLS
ALTER TABLE user_auth ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Allow public SELECT on user_auth" ON user_auth;
DROP POLICY IF EXISTS "Allow public INSERT on user_auth" ON user_auth;
DROP POLICY IF EXISTS "Enable read access for all users" ON user_auth;
DROP POLICY IF EXISTS "Enable insert access for all users" ON user_auth;

-- Create new policies
CREATE POLICY "Allow public SELECT on user_auth" 
ON user_auth 
FOR SELECT 
TO public 
USING (true);

CREATE POLICY "Allow public INSERT on user_auth" 
ON user_auth 
FOR INSERT 
TO public 
WITH CHECK (true);

-- ============================================
-- USER_PROFILES TABLE POLICIES
-- ============================================

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Allow public SELECT on user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow public INSERT on user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow public UPDATE on user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON user_profiles;
DROP POLICY IF EXISTS "Enable insert access for all users" ON user_profiles;

-- Create new policies
CREATE POLICY "Allow public SELECT on user_profiles" 
ON user_profiles 
FOR SELECT 
TO public 
USING (true);

CREATE POLICY "Allow public INSERT on user_profiles" 
ON user_profiles 
FOR INSERT 
TO public 
WITH CHECK (true);

CREATE POLICY "Allow public UPDATE on user_profiles" 
ON user_profiles 
FOR UPDATE 
TO public 
USING (true)
WITH CHECK (true);

-- ============================================
-- APPOINTMENTS TABLE POLICIES
-- ============================================

-- Enable RLS
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Allow public SELECT on appointments" ON appointments;
DROP POLICY IF EXISTS "Allow public INSERT on appointments" ON appointments;
DROP POLICY IF EXISTS "Allow public UPDATE on appointments" ON appointments;
DROP POLICY IF EXISTS "Enable read access for all users" ON appointments;
DROP POLICY IF EXISTS "Enable insert access for all users" ON appointments;

-- Create new policies
CREATE POLICY "Allow public SELECT on appointments" 
ON appointments 
FOR SELECT 
TO public 
USING (true);

CREATE POLICY "Allow public INSERT on appointments" 
ON appointments 
FOR INSERT 
TO public 
WITH CHECK (true);

CREATE POLICY "Allow public UPDATE on appointments" 
ON appointments 
FOR UPDATE 
TO public 
USING (true)
WITH CHECK (true);

-- ============================================
-- VERIFY POLICIES
-- ============================================

-- Check user_auth policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'user_auth';

-- Check user_profiles policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'user_profiles';

-- Check appointments policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'appointments';
```

## Verify Policies Are Applied

**After running the SQL above, verify:**

```sql
-- Should show 2 policies for user_auth
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'user_auth';

-- Should show 3 policies for user_profiles
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'user_profiles';

-- Should show 3 policies for appointments
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'appointments';
```

**Expected output:**
```
user_auth policies:
- Allow public SELECT on user_auth (SELECT)
- Allow public INSERT on user_auth (INSERT)

user_profiles policies:
- Allow public SELECT on user_profiles (SELECT)
- Allow public INSERT on user_profiles (INSERT)
- Allow public UPDATE on user_profiles (UPDATE)

appointments policies:
- Allow public SELECT on appointments (SELECT)
- Allow public INSERT on appointments (INSERT)
- Allow public UPDATE on appointments (UPDATE)
```

## Test After Applying Policies

**Test the query directly in SQL Editor:**

```sql
-- This should return your auth record
SELECT * FROM user_auth WHERE email = 'your.email@example.com';

-- This should return your profile
SELECT * FROM user_profiles WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

If both return results, policies are working!

## Alternative: Use Supabase Dashboard UI

### Method 1: Via Authentication → Policies

1. **Supabase Dashboard** → **Authentication** (left sidebar)
2. **Click "Policies"** tab
3. **Find `user_auth` table**
4. **Click "+ New Policy"**
5. **Select "Enable read access for all users"**
6. **Click "Review"** → **"Save policy"**
7. **Repeat** for `user_profiles` table

### Method 2: Via Table Editor

1. **Supabase Dashboard** → **Table Editor**
2. **Click `user_auth` table**
3. **Click the lock icon** (🔒) at top
4. **Enable "Enable read access for all users"**
5. **Click "Save"**
6. **Repeat** for `user_profiles`

## Common RLS Issues

### Issue 1: RLS Enabled but No Policies
**Symptom**: Queries return empty even though data exists
**Fix**: Add policies (Solution 1 above)

### Issue 2: Policies Too Restrictive
**Symptom**: Only some data visible
**Fix**: Use `USING (true)` for public access

### Issue 3: Wrong Role in Policy
**Symptom**: Works in SQL Editor but not in app
**Fix**: Make sure policy is `TO public`, not `TO authenticated`

## Security Note

**For a demo/development app**, public SELECT access is fine.

**For production**, you'd want more restrictive policies:

```sql
-- Example: User can only see their own auth record
CREATE POLICY "Users can view own auth record" 
ON user_auth 
FOR SELECT 
TO authenticated 
USING (auth.uid() = id);

-- Example: User can only see their own profile
CREATE POLICY "Users can view own profile" 
ON user_profiles 
FOR SELECT 
TO authenticated 
USING (auth.email() = email);
```

But for now, use the public policies to get it working.

## After Fixing Policies

1. ✅ Refresh your app
2. ✅ Try logging in
3. ✅ Check browser console:

**Should see:**
```
Auth query result: { found: true, error: null, data: {...} }
✓ Password verified
✓ Account matches registered address
```

## Quick Test Command

**Run this in browser console after fixing policies:**

```javascript
const { data, error } = await supabase
  .from('user_auth')
  .select('*')
  .eq('email', 'your.email@example.com');

console.log('Data:', data);
console.log('Error:', error);
```

- ✅ If `data` has a record → Policies working!
- ❌ If `data` is null and `error` exists → Still blocked

## Summary

**Problem**: RLS policies blocking access to user_auth table
**Solution**: Add public SELECT policy
**Time**: 30 seconds

**Run this SQL now:**
```sql
ALTER TABLE user_auth ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public SELECT on user_auth" ON user_auth;
CREATE POLICY "Allow public SELECT on user_auth" ON user_auth FOR SELECT TO public USING (true);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public SELECT on user_profiles" ON user_profiles;
CREATE POLICY "Allow public SELECT on user_profiles" ON user_profiles FOR SELECT TO public USING (true);
```

Then try logging in! 🚀
