# Contract Method Fixes - All Issues

## Issue 1: recordCount and appointmentCount (Private Variables)

### Problem
Components were trying to call `contract.methods.recordCount()` and `contract.methods.appointmentCount()`, but these methods don't exist.

### Root Cause
In `contracts/MentalHealthCare.sol`, both `recordCount` and `appointmentCount` are declared as **private** variables:

```solidity
uint256 private recordCount;
uint256 private appointmentCount;
```

Private variables in Solidity:
- ❌ Do NOT automatically get public getter functions
- ❌ Cannot be accessed from outside the contract
- ✅ Only accessible within the contract itself

### What Was Fixed - AdminDashboard.tsx
**Problem:** Trying to call `contract.methods.recordCount().call()`

**Solution:** Removed the call since recordCount is not accessible. Set to 0 for now.

```typescript
// BEFORE (ERROR):
const recordCount: any = await contract.methods.recordCount().call();

// AFTER (FIXED):
const recordCount = 0; // Private variable, cannot access
```

### What Was Fixed - TherapistDashboard.tsx
**Problem:** Looping through `appointmentCount` to get all appointments (inefficient and not accessible)

**Solution:** Use the proper getter function `getTherapistAppointments()`

```typescript
// BEFORE (ERROR):
const appointmentCount: any = await contract.methods.appointmentCount().call();
for (let i = 1; i <= Number(appointmentCount); i++) {
  const appointment: any = await contract.methods.appointments(i).call();
  // ...
}

// AFTER (FIXED):
const appointmentIds: any = await contract.methods
  .getTherapistAppointments(account)
  .call();

for (const id of appointmentIds) {
  const appointment: any = await contract.methods.appointments(id).call();
  // ...
}
```

**Benefits:**
- ✅ Works (uses public getter function)
- ✅ More efficient (only gets therapist's appointments)
- ✅ Faster (doesn't loop through all appointments in the contract)

---

## Issue 2: createAppointment (Wrong Function Name)

### Problem
**Error:**
```
TypeError: contract.methods.createAppointment is not a function
```

### Root Cause
The code was calling **`createAppointment()`** but the actual contract function is **`scheduleAppointment()`**.

**Contract signature:**
```solidity
function scheduleAppointment(address _therapist, uint256 _timestamp) public onlyPatient
```

### What Was Fixed - AppointmentScheduling.tsx

**BEFORE (ERROR):**
```typescript
await contract.methods
  .createAppointment(
    selectedTherapist,
    Math.floor(timestamp),
    Math.floor(timestamp)  // ← Extra parameter!
  )
  .send({ from: account });
```

**AFTER (FIXED):**
```typescript
await contract.methods
  .scheduleAppointment(
    selectedTherapist,      // therapist address
    Math.floor(timestamp)   // appointment timestamp (only 1 timestamp needed!)
  )
  .send({ from: account });
```

---

## Complete Contract Method Reference

### Appointment Functions

#### 1. Schedule Appointment (Patient)
```solidity
function scheduleAppointment(address _therapist, uint256 _timestamp) public onlyPatient
```

**Usage:**
```typescript
await contract.methods
  .scheduleAppointment(therapistAddress, timestamp)
  .send({ from: patientAddress });
```

#### 2. Confirm Appointment (Therapist)
```solidity
function confirmAppointment(uint256 _appointmentId) public onlyTherapist
```

#### 3. Complete Appointment (Therapist)
```solidity
function completeAppointment(uint256 _appointmentId) public onlyTherapist
```

#### 4. Cancel Appointment
```solidity
function cancelAppointment(uint256 _appointmentId) public
```

#### 5. Get Patient Appointments
```solidity
function getPatientAppointments(address _patient) public view returns (uint256[] memory)
```

#### 6. Get Therapist Appointments
```solidity
function getTherapistAppointments(address _therapist) public view returns (uint256[] memory)
```

### User Registration Functions

#### Register Patient
```solidity
function registerPatient(string memory _name, uint256 _age, string memory _gender) public
```

#### Register Therapist
```solidity
function registerTherapist(
    string memory _name,
    uint256 _age,
    string memory _gender,
    string memory _specialization,
    string memory _license,
    uint256 _consultationFee
) public
```

#### Verify Therapist (Admin Only)
```solidity
function verifyTherapist(address _therapist) public onlyAdmin
```

### Query Functions

#### Get User Role
```solidity
function getUserRole(address _user) public view returns (uint256)
```
Returns: `0` = None, `1` = Patient, `2` = Therapist, `3` = Admin

#### Get Patient Info
```solidity
function patients(address) public view returns (
    string name, uint256 age, string gender, bool isActive
)
```

#### Get Therapist Info
```solidity
function therapists(address) public view returns (
    string name, uint256 age, string gender,
    string specialization, string license, uint256 consultationFee,
    bool isVerified, bool isActive
)
```

#### Get Appointment Info
```solidity
function appointments(uint256) public view returns (
    uint256 appointmentId, address patient, address therapist,
    uint256 timestamp, bool isConfirmed, bool isCompleted, string status
)
```

---

## Common Mistakes

### 1. Wrong Function Names
```typescript
// ❌ WRONG
contract.methods.createAppointment(...)
contract.methods.bookAppointment(...)

// ✅ CORRECT
contract.methods.scheduleAppointment(...)
```

### 2. Accessing Private Variables
```typescript
// ❌ WRONG - These are private, no getter exists
contract.methods.recordCount().call()
contract.methods.appointmentCount().call()

// ✅ CORRECT - Use public getter functions
contract.methods.getPatientAppointments(address).call()
contract.methods.getTherapistAppointments(address).call()
```

### 3. Wrong Number of Parameters
```typescript
// ❌ WRONG - Too many parameters
.scheduleAppointment(therapist, timestamp, extraParam)

// ✅ CORRECT - Exactly 2 parameters
.scheduleAppointment(therapist, timestamp)
```

### 4. Looping Through All Appointments
```typescript
// ❌ WRONG - Inefficient, and appointmentCount is private
for (let i = 0; i < appointmentCount; i++) {
    const appt = await contract.methods.appointments(i).call()
}

// ✅ CORRECT - Use getter to get only relevant appointments
const ids = await contract.methods.getTherapistAppointments(address).call()
for (const id of ids) {
    const appt = await contract.methods.appointments(id).call()
}
```

---

## Files Fixed

1. ✅ **AdminDashboard.tsx** - Removed `recordCount()` call
2. ✅ **TherapistDashboard.tsx** - Use `getTherapistAppointments()` instead of looping
3. ✅ **AppointmentScheduling.tsx** - Changed `createAppointment()` to `scheduleAppointment()`

---

## Testing Contract Methods

**Test in browser console:**

```javascript
// Check available methods
console.log('Contract methods:', Object.keys(window.contract.methods));

// Should include:
// - scheduleAppointment ✓
// - confirmAppointment ✓
// - getPatientAppointments ✓
// - getTherapistAppointments ✓

// Should NOT include:
// - createAppointment ✗
// - recordCount ✗
// - appointmentCount ✗
```

---

## Summary

| Issue | Cause | Fix |
|-------|-------|-----|
| `recordCount is not a function` | Private variable | Set to 0 or remove |
| `appointmentCount is not a function` | Private variable | Use `getTherapistAppointments()` |
| `createAppointment is not a function` | Wrong function name | Use `scheduleAppointment()` |

**Key Takeaway:** Always check the contract's actual function names and access modifiers (public vs private) before calling methods from the frontend!

```

**Alternative:** If you need the record count, you can:
- Count records from Supabase
- Add a public getter function to the contract and redeploy

### 2. TherapistDashboard.tsx
**Problem:** Trying to loop through all appointments using `appointmentCount`

**Solution:** Use the existing `getTherapistAppointments()` function instead

```typescript
// BEFORE (ERROR):
const appointmentCount: any = await contract.methods.appointmentCount().call();
for (let i = 1; i <= count; i++) {
  const appointment = await contract.methods.appointments(i).call();
  // check if therapist matches...
}

// AFTER (FIXED):
const appointmentIds: any = await contract.methods.getTherapistAppointments(account).call();
for (const id of appointmentIds) {
  const appointment = await contract.methods.appointments(id).call();
  // already filtered for this therapist!
}
```

## Available Contract Functions

### ✅ Public Getter Functions (CAN use):

```solidity
// From the contract - these WORK:
function getUserRole(address user) public view returns (uint256)
function getPatientDetails(address _patient) public view returns (Patient memory)
function getTherapistDetails(address _therapist) public view returns (Therapist memory)
function getPatientRecords(address _patient) public view returns (uint256[] memory)
function getPatientAppointments(address _patient) public view returns (uint256[] memory)
function getTherapistAppointments(address _therapist) public view returns (uint256[] memory)
```

### ❌ Private Variables (CANNOT use):

```solidity
// These are PRIVATE - cannot access:
uint256 private recordCount;
uint256 private appointmentCount;
```

### ✅ Public Mappings (CAN use with specific key):

```solidity
// These are PUBLIC - can access with a key:
mapping(address => Patient) public patients;
mapping(address => Therapist) public therapists;
mapping(uint256 => MentalHealthRecord) public records;
mapping(uint256 => Appointment) public appointments;
mapping(address => mapping(address => bool)) public patientTherapistAuth;
```

**Usage:**
```javascript
// ✅ Works:
const patient = await contract.methods.patients(address).call();
const record = await contract.methods.records(recordId).call();
const appointment = await contract.methods.appointments(appointmentId).call();

// ❌ Does NOT work:
const count = await contract.methods.recordCount().call(); // Private!
```

## How to Add Public Getters (If Needed)

If you need to access `recordCount` or `appointmentCount`, add these functions to the contract:

```solidity
// Add to contracts/MentalHealthCare.sol

function getRecordCount() public view returns (uint256) {
    return recordCount;
}

function getAppointmentCount() public view returns (uint256) {
    return appointmentCount;
}
```

Then:
1. Recompile the contract in Truffle: `truffle compile`
2. Redeploy from Remix IDE
3. Update contract address in `/client/src/config/contracts.ts`
4. Update ABI in `/client/src/contracts/MentalHealthCare.json`

## Current Status

### ✅ Fixed Components:
- **AdminDashboard.tsx**: No longer tries to access recordCount
- **TherapistDashboard.tsx**: Uses getTherapistAppointments() instead of looping through appointmentCount

### ✅ Benefits:
- No more "is not a function" errors
- More efficient (uses proper getter functions)
- Faster loading (no need to loop through all appointments)

### 📊 Record Count Display:
Currently shows `0` in admin dashboard. If you want the actual count:
- **Option 1**: Count from Supabase (if you track records there)
- **Option 2**: Add public getter to contract and redeploy
- **Option 3**: Keep as 0 (if not critical)

## Testing

After refresh, you should see:
- ✅ Admin dashboard loads without errors
- ✅ Shows pending and verified therapists correctly
- ✅ Therapist dashboard loads without errors
- ✅ Shows appointments (if any exist)

Check browser console for any remaining errors.
