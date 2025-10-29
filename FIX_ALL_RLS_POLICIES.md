# Fix ALL Supabase RLS Policies - Complete Solution

## Problem

**400 Error on appointments**: RLS policies blocking database access

You're getting errors because **Row Level Security (RLS)** is enabled on your Supabase tables but there are no policies allowing access.

## Issues You're Experiencing

1. ❌ **Login fails**: Cannot read `user_auth` table
2. ❌ **Registration fails**: Cannot insert into `user_auth` or `user_profiles`
3. ❌ **Appointments fail** (400 error): Cannot insert into `appointments` table
4. ❌ **Admin dashboard fails**: Cannot read `user_profiles` table

## THE COMPLETE FIX - Run This SQL

**Go to Supabase Dashboard → SQL Editor → New Query**

**Copy and paste this ENTIRE SQL block:**

```sql
-- ============================================
-- FIX ALL RLS POLICIES
-- This will allow your app to work properly
-- ============================================

-- ============================================
-- USER_AUTH TABLE
-- ============================================
ALTER TABLE user_auth ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies
DROP POLICY IF EXISTS "Allow public SELECT on user_auth" ON user_auth;
DROP POLICY IF EXISTS "Allow public INSERT on user_auth" ON user_auth;
DROP POLICY IF EXISTS "Enable read access for all users" ON user_auth;
DROP POLICY IF EXISTS "Enable insert access for all users" ON user_auth;

-- Create new policies for login and registration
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
-- USER_PROFILES TABLE
-- ============================================
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies
DROP POLICY IF EXISTS "Allow public SELECT on user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow public INSERT on user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow public UPDATE on user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON user_profiles;
DROP POLICY IF EXISTS "Enable insert access for all users" ON user_profiles;

-- Create new policies for profile management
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
-- APPOINTMENTS TABLE (FIXES YOUR 400 ERROR!)
-- ============================================
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies
DROP POLICY IF EXISTS "Allow public SELECT on appointments" ON appointments;
DROP POLICY IF EXISTS "Allow public INSERT on appointments" ON appointments;
DROP POLICY IF EXISTS "Allow public UPDATE on appointments" ON appointments;
DROP POLICY IF EXISTS "Enable read access for all users" ON appointments;
DROP POLICY IF EXISTS "Enable insert access for all users" ON appointments;

-- Create new policies for appointment booking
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
-- VERIFY POLICIES WERE CREATED
-- ============================================
SELECT 
    tablename, 
    policyname, 
    cmd
FROM pg_policies 
WHERE tablename IN ('user_auth', 'user_profiles', 'appointments')
ORDER BY tablename, cmd;
```

## Expected Output After Running

You should see this output from the verification query:

```
tablename       | policyname                           | cmd
----------------|--------------------------------------|--------
appointments    | Allow public INSERT on appointments  | INSERT
appointments    | Allow public SELECT on appointments  | SELECT
appointments    | Allow public UPDATE on appointments  | UPDATE
user_auth       | Allow public INSERT on user_auth     | INSERT
user_auth       | Allow public SELECT on user_auth     | SELECT
user_profiles   | Allow public INSERT on user_profiles | INSERT
user_profiles   | Allow public SELECT on user_profiles | SELECT
user_profiles   | Allow public UPDATE on user_profiles | UPDATE
```

**If you see 8 rows like above, you're all set!** ✅

## Quick Test - Verify It Works

### Test in SQL Editor

Run these queries in Supabase SQL Editor:

```sql
-- Test 1: Can you read user_auth?
SELECT * FROM user_auth LIMIT 1;

-- Test 2: Can you read user_profiles?
SELECT * FROM user_profiles LIMIT 1;

-- Test 3: Can you read appointments?
SELECT * FROM appointments LIMIT 1;
```

**All three should return results (or empty if no data).** 
**❌ If you get permission errors, policies aren't applied yet.**

### Test in Your App

1. **Refresh your React app** (hard refresh: Cmd+Shift+R)
2. **Try logging in** - should work now
3. **Try booking an appointment** - should work now (no more 400 error!)

## Alternative: Temporary Quick Test

**If you want to quickly test if RLS is the problem:**

```sql
-- Temporarily disable RLS on all tables
ALTER TABLE user_auth DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE appointments DISABLE ROW LEVEL SECURITY;
```

**Then try your app.**
- ✅ If everything works → RLS was definitely the problem
- ❌ Then re-enable and add policies:

```sql
-- Re-enable RLS
ALTER TABLE user_auth ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
```

**Then run the complete fix from the top of this guide.**

## What These Policies Do

### For `user_auth`:
- **SELECT**: Allows login to check credentials
- **INSERT**: Allows registration to create new users

### For `user_profiles`:
- **SELECT**: Allows reading user profile data (for admin dashboard, etc.)
- **INSERT**: Allows creating new profiles during registration
- **UPDATE**: Allows updating profile data (like verification status)

### For `appointments`:
- **SELECT**: Allows reading appointments (for dashboards)
- **INSERT**: Allows booking new appointments ← **This fixes your 400 error!**
- **UPDATE**: Allows updating appointment status (cancel, complete, etc.)

## Console Test Commands

**After applying policies, test in browser console:**

```javascript
// Test 1: Can read user_auth
const { data: auth, error: authError } = await supabase
  .from('user_auth')
  .select('*');
console.log('Auth data:', auth, 'Error:', authError);

// Test 2: Can read user_profiles
const { data: profiles, error: profilesError } = await supabase
  .from('user_profiles')
  .select('*');
console.log('Profiles data:', profiles, 'Error:', profilesError);

// Test 3: Can insert into appointments
const { data: appt, error: apptError } = await supabase
  .from('appointments')
  .insert([{
    patient_id: '0xTEST',
    therapist_id: '0xTEST',
    date: '2025-10-15',
    time: '10:00',
    status: 'pending',
    notes: 'Test'
  }])
  .select();
console.log('Appointment data:', appt, 'Error:', apptError);
```

**All three should work without errors!**

## Troubleshooting

### Still Getting 400 Error?

**Check if policies exist:**
```sql
SELECT * FROM pg_policies WHERE tablename = 'appointments';
```

**Should show 3 policies (SELECT, INSERT, UPDATE).**

**If empty**, run the complete fix again.

### Still Getting Permission Denied?

**Check RLS status:**
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('user_auth', 'user_profiles', 'appointments');
```

**Should show:**
```
tablename       | rowsecurity
----------------|------------
user_auth       | t (true)
user_profiles   | t (true)
appointments    | t (true)
```

### Policies Not Applying?

**Delete ALL policies and start fresh:**
```sql
-- Nuclear option - delete all policies
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname, tablename FROM pg_policies 
              WHERE tablename IN ('user_auth', 'user_profiles', 'appointments'))
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', r.policyname, r.tablename);
    END LOOP;
END $$;

-- Then run the complete fix from top of this guide
```

## After Fixing - What to Test

1. ✅ **Login** - Should work without errors
2. ✅ **Registration** - Should create user_auth + user_profiles records
3. ✅ **Admin Dashboard** - Should load therapist list
4. ✅ **Book Appointment** - Should work without 400 error
5. ✅ **View Appointments** - Should show booked appointments

## Security Note

**For development/demo**: Public access (current setup) is fine.

**For production**: You'd restrict policies to specific users:

```sql
-- Example: Only allow users to see their own appointments
CREATE POLICY "Users see own appointments" 
ON appointments 
FOR SELECT 
TO authenticated 
USING (patient_id = current_user_id OR therapist_id = current_user_id);
```

But for now, keep the public policies to get everything working.

## Summary

**Problem**: RLS blocking all database access
**Solution**: Add public SELECT/INSERT/UPDATE policies to all tables
**Time**: 2 minutes

**Run the complete SQL from the top** → **Refresh app** → **Everything should work!** 🚀

---

## Quick Copy-Paste Fix

**Just run this in Supabase SQL Editor:**

```sql
ALTER TABLE user_auth ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public SELECT on user_auth" ON user_auth FOR SELECT TO public USING (true);
CREATE POLICY "Allow public INSERT on user_auth" ON user_auth FOR INSERT TO public WITH CHECK (true);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public SELECT on user_profiles" ON user_profiles FOR SELECT TO public USING (true);
CREATE POLICY "Allow public INSERT on user_profiles" ON user_profiles FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Allow public UPDATE on user_profiles" ON user_profiles FOR UPDATE TO public USING (true) WITH CHECK (true);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public SELECT on appointments" ON appointments FOR SELECT TO public USING (true);
CREATE POLICY "Allow public INSERT on appointments" ON appointments FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Allow public UPDATE on appointments" ON appointments FOR UPDATE TO public USING (true) WITH CHECK (true);
```

**That's it!** 🎉
