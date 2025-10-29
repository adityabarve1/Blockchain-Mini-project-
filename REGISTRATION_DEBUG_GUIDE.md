# Registration Transaction Revert Debugging Guide

## Issue
Transaction is being reverted by the EVM when trying to register a patient or therapist.

## Possible Causes

### 1. **Address Already Has a Role**
The contract checks `getUserRole(msg.sender) == 0` before registration.

**To check:**
- Open browser console
- Run this command:
```javascript
const role = await window.contract.methods.getUserRole(window.account).call();
console.log('Current role:', role); // 0=none, 1=patient, 2=therapist, 3=admin
```

**Solution:** If role is not 0, this address is already registered. Use a different MetaMask account.

### 2. **Already Registered Check**
For patients: `require(!patients[msg.sender].isRegistered, "Patient already registered")`
For therapists: `require(!therapists[msg.sender].isVerified, "Therapist already registered")`

**To check for patient:**
```javascript
const patient = await window.contract.methods.patients(window.account).call();
console.log('Patient data:', patient);
console.log('Is registered:', patient.isRegistered);
```

**To check for therapist:**
```javascript
const therapist = await window.contract.methods.therapists(window.account).call();
console.log('Therapist data:', therapist);
console.log('Is verified:', therapist.isVerified);
console.log('Has name:', therapist.name);
```

**Solution:** If already registered, use a different account or clear the registration on the contract.

### 3. **Contract Not Updated**
The deployed contract might be an old version without the `getUserRole()` function.

**To check:**
```javascript
try {
  const role = await window.contract.methods.getUserRole(window.account).call();
  console.log('Contract has getUserRole:', true);
} catch (e) {
  console.log('Contract missing getUserRole:', e.message);
}
```

**Solution:** Redeploy the updated contract from Remix IDE.

### 4. **Empty or Invalid Parameters**
Check if form data is valid before sending.

**To check in Registration.tsx:**
- Name should not be empty
- Age should be a valid number (for patients)
- Gender should not be empty (for patients)
- Specialization, license, consultationFee should not be empty (for therapists)

## Step-by-Step Debugging

### Step 1: Check Current Role
```javascript
const role = await window.contract.methods.getUserRole(window.account).call();
console.log('Role:', role, '(0=none, 1=patient, 2=therapist, 3=admin)');
```

### Step 2: Check if Already Registered as Patient
```javascript
const patient = await window.contract.methods.patients(window.account).call();
console.log('Patient registered:', patient.isRegistered);
```

### Step 3: Check if Already Registered as Therapist
```javascript
const therapist = await window.contract.methods.therapists(window.account).call();
console.log('Therapist name:', therapist.name);
console.log('Therapist verified:', therapist.isVerified);
```

### Step 4: Test Registration with Console
Try registering directly from console to see exact error:

**For Patient:**
```javascript
await window.contract.methods
  .registerPatient("Test Patient", 25, "Male")
  .send({ from: window.account })
  .then(receipt => console.log('Success:', receipt))
  .catch(err => console.error('Error:', err));
```

**For Therapist:**
```javascript
await window.contract.methods
  .registerTherapist("Test Therapist", "Psychology", "LIC123", "100")
  .send({ from: window.account })
  .then(receipt => console.log('Success:', receipt))
  .catch(err => console.error('Error:', err));
```

## Quick Fix: Use a Fresh MetaMask Account

1. Open MetaMask
2. Click on the account icon (top right)
3. Select "Add account" or "Import account"
4. Use this new account to register
5. Make sure the new account has test ETH on Sepolia

## Verify Contract Version

Check if your deployed contract has the latest code:
1. Go to https://sepolia.etherscan.io/address/0xe08f6077fd3c8f074264050ec3b56ee78c8d00e8#code
2. Verify the contract source matches your local `contracts/MentalHealthCare.sol`
3. If not matching, redeploy from Remix IDE

## Check Contract on Remix

1. Open Remix: https://remix.ethereum.org
2. Load your `MentalHealthCare.sol` contract
3. Compile with Solidity 0.8.19
4. Connect to "Injected Provider - MetaMask" 
5. In "Deployed Contracts" section, enter your contract address: `0xe08f6077fd3c8f074264050ec3b56ee78c8d00e8`
6. Click "At Address" to load the deployed contract
7. Test `getUserRole` function with your address
8. Test `patients` or `therapists` mapping with your address

## Common Solutions

### Solution 1: Use Different Account
If address already has a role, switch MetaMask accounts.

### Solution 2: Redeploy Contract
If contract is outdated:
1. Compile updated contract in Remix
2. Deploy with "Injected Provider - MetaMask"
3. Update address in `/client/src/config/contracts.ts`
4. Restart React app

### Solution 3: Check Form Data
Add console.log in Registration.tsx before sending transaction:
```typescript
console.log('Registering with data:', {
  name: formData.name,
  age: formData.age,
  gender: formData.gender
});
```

## Testing in Browser Console

Add these to test in browser console (after app loads):

```javascript
// Make contract and account globally accessible for debugging
window.contract = contract; // Add in Web3Context
window.account = account;   // Add in Web3Context
```

Then you can test directly in browser DevTools console.
