# Therapist Not Showing in Admin Panel - Debug Guide

## Problem
Therapist is registered in Supabase but not showing in Admin Panel for verification.

## Root Cause
The admin panel checks TWO places:
1. ✅ **Supabase** - user_profiles table (database)
2. ❌ **Blockchain** - Smart contract (may be missing)

If the therapist exists in Supabase but NOT on the blockchain, they won't show up.

## Why This Happens

During registration, there are TWO steps:
1. **Blockchain registration** - Calls `contract.methods.registerTherapist()`
2. **Database registration** - Inserts into Supabase tables

If blockchain registration failed (but database succeeded), you'll see:
- ✅ Therapist in Supabase `user_profiles` table
- ❌ Therapist NOT in blockchain smart contract
- ❌ Admin panel doesn't show them

## How to Debug

### Step 1: Check Browser Console

1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Refresh admin dashboard
4. Look for logs:

```javascript
=== Fetching Admin Dashboard Data ===
Users from Supabase: [...]
Therapist blockchain data for 0x...: { name: '', specialization: '', ... }
⚠️ Therapist in Supabase but NOT on blockchain: 0x...
   Name from Supabase: John Doe
```

### Step 2: Check What Console Shows

#### Case A: Therapist IS on blockchain (Good!)
```javascript
Therapist blockchain data for 0x40dffd38...: {
  name: 'John Doe',
  specialization: 'Psychology',
  license: 'LIC123',
  isVerified: false,
  consultationFee: '100'
}
⏳ Pending therapist: John Doe
```
**Status**: ✅ Should show in "Pending Verification" tab

#### Case B: Therapist NOT on blockchain (Problem!)
```javascript
Therapist blockchain data for 0x40dffd38...: {
  name: '',
  specialization: '',
  license: '',
  isVerified: false,
  consultationFee: '0'
}
⚠️ Therapist in Supabase but NOT on blockchain: 0x40dffd38...
   Name from Supabase: John Doe
```
**Status**: ⚠️ Registration didn't complete on blockchain

## Solutions

### Solution 1: Check if Blockchain Registration Succeeded

**Open browser console and run:**
```javascript
// Replace with the therapist's Ethereum address
const address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
const therapist = await window.contract.methods.therapists(address).call();
console.log('Therapist on blockchain:', therapist);
```

**Expected if registered:**
```javascript
{
  name: 'John Doe',
  specialization: 'Psychology',
  license: 'LIC123',
  isVerified: false,
  consultationFee: '100'
}
```

**If NOT registered (empty):**
```javascript
{
  name: '',
  specialization: '',
  license: '',
  isVerified: false,
  consultationFee: '0'
}
```

### Solution 2: Re-register on Blockchain

If therapist is in Supabase but NOT on blockchain:

1. **Switch to the therapist's MetaMask account**
2. **Go to browser console (F12)**
3. **Run blockchain registration manually:**

```javascript
// Replace with actual values from Supabase
await window.contract.methods.registerTherapist(
  'John Doe',           // name
  'Psychology',         // specialization
  'LIC123',            // license
  '100'                // consultation fee (as string)
).send({ from: window.account });
```

4. **Approve the MetaMask transaction**
5. **Wait for confirmation**
6. **Refresh admin dashboard** - should now show!

### Solution 3: Check Registration Transaction

If you just registered, check if the transaction succeeded:

1. **Go to Sepolia Etherscan**: https://sepolia.etherscan.io/
2. **Enter therapist's address**: `0x40dffd38251334e6e0956d74ea88da5e704f3ff7`
3. **Check recent transactions**
4. **Look for:**
   - ✅ Green checkmark = Success
   - ❌ Red X = Failed (reverted)

If transaction failed, check the error reason and try registering again.

## Verification Steps

### Verify Supabase Record

**SQL Query in Supabase:**
```sql
SELECT * FROM user_profiles 
WHERE ethereum_address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
```

Should show:
- ✅ `role`: 'therapist'
- ✅ `name`: Your name
- ✅ `email`: Your email
- ✅ `specialization`: Your specialization
- ✅ `license`: Your license

### Verify Blockchain Record

**Browser Console:**
```javascript
const address = '0x40dffd38251334e6e0956d74ea88da5e704f3ff7';
const therapist = await contract.methods.therapists(address).call();
console.log('Name:', therapist.name);
console.log('Verified:', therapist.isVerified);
```

Should show:
- ✅ `Name`: Your name (not empty)
- ✅ `Verified`: false (waiting for admin)

## After Fixing

Once therapist is properly registered on blockchain:

1. **Refresh admin dashboard**
2. **Go to "Pending Verification" tab**
3. **You should see the therapist listed**
4. **Click "Verify"** to approve them

## Common Issues

### Issue 1: Transaction Reverted During Registration
**Symptoms**: Supabase has record, blockchain doesn't
**Cause**: MetaMask account already had a role
**Solution**: Use Solution 2 above, or register with different account

### Issue 2: Not Enough Gas
**Symptoms**: Transaction failed on blockchain
**Cause**: Not enough Sepolia ETH
**Solution**: Get more test ETH from faucet, try again

### Issue 3: Wrong Network
**Symptoms**: Transaction sent to wrong network
**Cause**: MetaMask on different network than contract
**Solution**: Switch MetaMask to Sepolia, refresh page, try again

## Latest Code Changes

I've updated the AdminDashboard to:
- ✅ Show better console logs
- ✅ Display therapists even if not on blockchain (with warning)
- ✅ Clearly indicate which therapists are pending vs verified
- ✅ Show if therapist is in database but missing from blockchain

## Quick Test

**In browser console, after refreshing admin page:**

Look for these log messages:
```
=== Fetching Admin Dashboard Data ===
Users from Supabase: [...]
Therapist blockchain data for 0x...: {...}
```

This will tell you exactly what's happening!

## Expected Flow

### Successful Registration:
1. ✅ User fills registration form
2. ✅ Blockchain transaction approved and confirmed
3. ✅ Data saved to Supabase user_auth
4. ✅ Data saved to Supabase user_profiles
5. ✅ Admin can see in "Pending Verification"

### Failed Registration (what might have happened):
1. ✅ User fills registration form
2. ❌ Blockchain transaction failed/reverted
3. ✅ Data saved to Supabase anyway (bug - should rollback)
4. ❌ Admin dashboard can't find therapist on blockchain
5. ❌ Not showing in admin panel

**Solution**: Re-register on blockchain manually (Solution 2)
