# Empty User List from Supabase - Debugging Guide

## Problem
Admin dashboard shows `Users from Supabase: []` (empty array)

This means the Supabase database query is returning NO users.

## Possible Causes

### 1. **No Users in Database** (Most Likely)
The `user_profiles` table is empty or has no therapist records.

### 2. **RLS (Row Level Security) Blocking Access**
Supabase RLS policies might be blocking the query.

### 3. **Table Doesn't Exist**
The `user_profiles` table might not be created yet.

## How to Check

### Step 1: Verify Supabase Table Exists

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard/project/ptsuhqxndrmpqbjqtkyu
2. **Click "Table Editor"** in left sidebar
3. **Look for `user_profiles` table**
4. **Check if it has any rows**

### Step 2: Check RLS Policies

1. **In Supabase Dashboard** → **Table Editor** → **user_profiles**
2. **Click the lock icon** or go to **Authentication** → **Policies**
3. **Check RLS policies for `user_profiles`**

**Expected Policy:**
```sql
-- Allow public SELECT access
CREATE POLICY "Allow public SELECT" ON user_profiles
FOR SELECT
TO public
USING (true);
```

### Step 3: Manually Query the Database

**In Supabase SQL Editor:**

```sql
-- Check if table exists
SELECT * FROM user_profiles;

-- Count total users
SELECT COUNT(*) FROM user_profiles;

-- Check therapists specifically
SELECT * FROM user_profiles WHERE role = 'therapist';

-- Check your specific address
SELECT * FROM user_profiles 
WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

### Step 4: Test Supabase Query in Browser Console

**Open browser console (F12) and run:**

```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*');

console.log('Data:', data);
console.log('Error:', error);
```

## Solutions

### Solution 1: If Table is Empty (No Users Registered)

**This means registration didn't save to Supabase.**

**Check browser console during registration for errors:**
- Look for Supabase errors
- Check if both `user_auth` and `user_profiles` inserts succeeded

**To test, register a new user:**
1. Create new MetaMask account
2. Get Sepolia ETH
3. Register as therapist
4. Watch browser console for any errors
5. Check Supabase table editor to see if record appears

### Solution 2: If RLS is Blocking

**Add/Update RLS Policy:**

1. **Supabase Dashboard** → **SQL Editor**
2. **Run this SQL:**

```sql
-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies (if any)
DROP POLICY IF EXISTS "Allow public SELECT" ON user_profiles;

-- Create new policy for public SELECT
CREATE POLICY "Allow public SELECT" 
ON user_profiles 
FOR SELECT 
TO public 
USING (true);

-- Also allow INSERT for registration
DROP POLICY IF EXISTS "Allow public INSERT" ON user_profiles;

CREATE POLICY "Allow public INSERT" 
ON user_profiles 
FOR INSERT 
TO public 
WITH CHECK (true);
```

3. **Test again**

### Solution 3: Verify Data Was Actually Saved

**Check if you have records in user_auth but not user_profiles:**

```sql
-- Check user_auth table
SELECT * FROM user_auth;

-- Check user_profiles table
SELECT * FROM user_profiles;

-- Find mismatches (users in auth but not in profiles)
SELECT a.email 
FROM user_auth a
LEFT JOIN user_profiles p ON a.email = p.email
WHERE p.id IS NULL;
```

If you have users in `user_auth` but not in `user_profiles`, registration partially failed.

### Solution 4: Manual Data Entry (Quick Fix)

If you know you registered but data is missing, manually add it:

**Supabase Dashboard** → **Table Editor** → **user_profiles** → **Insert Row**

```
id: (auto-generated UUID)
email: your_email@example.com
ethereum_address: 0x40dffd38251334e6e0956d74ea88da5e704f3ff7
role: therapist
name: Your Name
specialization: Your Specialization
license: Your License
consultation_fee: 100
created_at: (auto-generated)
```

Then refresh admin dashboard!

## Debug the Registration Flow

### Add Console Logs to Registration Component

The registration saves to Supabase here. Let's verify it's working:

**Check the Registration.tsx console output when you register:**

You should see:
```
Attempting blockchain registration...
[Transaction details]
Attempting to save to user_auth...
Attempting to save to user_profiles...
Registration successful!
```

If you see errors at any step, that's where the problem is.

## Quick Test: Insert Test Data

**To verify the admin dashboard works, insert a test therapist:**

**Supabase SQL Editor:**
```sql
-- Insert test therapist in user_profiles
INSERT INTO user_profiles (
  email, 
  ethereum_address, 
  role, 
  name, 
  specialization, 
  license,
  consultation_fee
) VALUES (
  'test@example.com',
  '0x40dffd38251334e6e0956d74ea88da5e704f3ff7',
  'therapist',
  'Test Therapist',
  'Psychology',
  'LIC123',
  '100'
);

-- Verify it was inserted
SELECT * FROM user_profiles WHERE email = 'test@example.com';
```

Then:
1. **Register this address on blockchain** (see previous guide)
2. **Refresh admin dashboard**
3. **Should now appear!**

## Most Likely Scenario

Based on the logs showing empty array, one of these is true:

1. ❌ **No users registered yet** in Supabase
2. ❌ **Registration failed** to save to Supabase (but might have saved to blockchain)
3. ❌ **RLS policies** are blocking the query
4. ❌ **Wrong table name** or table doesn't exist

## Action Steps

1. **Go to Supabase Dashboard** → **Table Editor**
2. **Check if `user_profiles` table exists**
3. **Check if it has any rows**
4. **If empty:** Registration didn't complete successfully
5. **If has rows but query returns empty:** RLS policy issue (use Solution 2)
6. **If table doesn't exist:** Run the schema setup SQL

## Verify Supabase Connection

**Test if Supabase is connected at all:**

```javascript
// In browser console
const { data, error } = await supabase
  .from('user_auth')
  .select('*')
  .limit(1);

console.log('Connection test:', { data, error });
```

If error, check:
- Supabase environment variables in `.env`
- Supabase project URL is correct
- Supabase anon key is correct

## Summary

**The issue**: Supabase query returns `[]` (no users)

**Most likely cause**: No users actually registered in Supabase database

**Next steps**:
1. Check Supabase Table Editor for `user_profiles` table
2. Verify it has data
3. If empty, try registering a new user and watch console for errors
4. If RLS is blocking, run Solution 2 SQL
5. If still issues, manually insert test data (Solution 4)

**Run the Supabase checks first, then we'll know exactly what's wrong!**
