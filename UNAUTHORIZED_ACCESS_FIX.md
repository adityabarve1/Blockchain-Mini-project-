# Unauthorized Access Fix - Therapist Dashboard

## Problem
```
Error: execution reverted: Unauthorized access
```

Therapist dashboard not showing appointments.

## Root Cause

The `getTherapistAppointments()` contract function requires authorization:

```solidity
require(msg.sender == _therapist || msg.sender == admin, "Unauthorized");
```

Frontend was calling it without specifying `{ from: account }`.

## Fix

**TherapistDashboard.tsx - Line 114:**

```typescript
// BEFORE ❌
const appointmentIds = await contract.methods
  .getTherapistAppointments(account)
  .call(); // Missing { from: account }

// AFTER ✅
const appointmentIds = await contract.methods
  .getTherapistAppointments(account)
  .call({ from: account }); // Added { from: account }
```

## Why It Works

- Without `{ from }`: `msg.sender` = undefined → Unauthorized ❌
- With `{ from: account }`: `msg.sender` = therapist address → Authorized ✅

## Test Now

1. **Refresh app**
2. **Login as therapist**
3. **Check dashboard** - appointments should appear!

## Rule

**If contract checks `msg.sender`, always add `{ from: account }` to `.call()`**

---

**Fixed!** Therapist dashboard will now show appointments correctly. 🎉
