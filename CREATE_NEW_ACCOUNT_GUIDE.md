# How to Create a New MetaMask Account for Testing

## Problem
Your current MetaMask account `0xf68a3b49ac64d26d67db2cc0c3e2b4fa8f99e53d` is the **Admin account** (role = 3). 

The admin account **cannot register** as a patient or therapist because:
- Each Ethereum address can only have ONE role
- Your address is already assigned the admin role (set in the contract constructor)
- The contract checks: `require(getUserRole(msg.sender) == 0, "Address already has a role")`

## Solution: Create a New MetaMask Account

### Step 1: Create a New Account in MetaMask

1. **Open MetaMask Extension**
   - Click the MetaMask icon in your browser

2. **Click on Your Account Icon**
   - Top right corner (circle with your account avatar)

3. **Select "Create Account"**
   - Or click "Add account or hardware wallet"
   - Then select "Add a new account"

4. **Name Your Account (Optional)**
   - Example: "Test Patient" or "Test Therapist"
   - Click "Create"

5. **New Account Created!**
   - You'll see a new address (different from admin address)
   - Copy this new address

### Step 2: Get Test ETH for the New Account

**Option 1: Use Sepolia Faucet**
1. Copy your new account address
2. Go to: https://sepoliafaucet.com/
3. Paste your address and request test ETH
4. Wait 1-2 minutes for ETH to arrive

**Option 2: Use Alternative Faucets**
- https://www.alchemy.com/faucets/ethereum-sepolia
- https://faucets.chain.link/sepolia

**Option 3: Transfer from Admin Account**
1. Switch back to your admin account in MetaMask
2. Click "Send"
3. Enter your new account address
4. Send 0.05 ETH (enough for testing)

### Step 3: Register with New Account

1. **Refresh the application page**
   - This ensures Web3Context picks up the new account

2. **Verify the new account is connected**
   - Check the account address displayed in the app
   - Should be different from: `0xf68a3b49ac64d26d67db2cc0c3e2b4fa8f99e53d`

3. **Go to Registration page**
   - The app should now allow registration
   - No warning about existing role

4. **Fill in the registration form**
   - For Patient: name, email, password, age, gender
   - For Therapist: name, email, password, specialization, license, fee

5. **Submit Registration**
   - MetaMask will prompt for transaction approval
   - Confirm the transaction
   - Wait for confirmation

### Step 4: Verify Registration

After successful registration, check in browser console:
```javascript
const role = await window.contract.methods.getUserRole('YOUR_NEW_ADDRESS').call();
console.log('New account role:', role); // Should be 1 (patient) or 2 (therapist)
```

## Account Summary

| Account Type | Address | Role | Can Register? |
|--------------|---------|------|---------------|
| **Admin** (Current) | `0xf68a3...e53d` | 3 | ❌ No |
| **New Account** | `0x...` | 0 (none) | ✅ Yes |

## Important Notes

### 1. Keep Track of Your Accounts
- Admin account: For verifying therapists and managing the system
- Patient account(s): For testing patient features
- Therapist account(s): For testing therapist features

### 2. Each Account Needs Sepolia ETH
- All transactions require gas fees
- Make sure each test account has at least 0.01 ETH

### 3. Admin Account Usage
Your admin account should be used for:
- ✅ Verifying therapists (after they register)
- ✅ Viewing admin dashboard
- ✅ Managing system
- ❌ NOT for registering as patient/therapist

### 4. Switching Between Accounts
To switch accounts in MetaMask:
1. Click account icon (top right)
2. Select the account you want to use
3. Refresh the application page

## Testing Flow

### Recommended Testing Sequence:

1. **Account 1 (Admin)** - `0xf68a3...e53d`
   - Already set as admin
   - Use for admin dashboard
   - Use to verify therapists

2. **Account 2 (New)** - Register as Patient
   - Create new account
   - Get test ETH
   - Register as patient
   - Test patient features

3. **Account 3 (New)** - Register as Therapist
   - Create another new account
   - Get test ETH
   - Register as therapist
   - Wait for admin verification
   - Test therapist features

4. **Account 1 (Admin)** - Verify Therapist
   - Switch back to admin account
   - Go to admin dashboard
   - Verify Account 3 (therapist)

5. **Account 3 (Therapist)** - Access Features
   - Switch to therapist account
   - Now can access full therapist features

## Quick Reference: Account Roles

```javascript
// Check any account's role
const role = await contract.methods.getUserRole('ADDRESS').call();
// 0 = No role (can register)
// 1 = Patient
// 2 = Therapist  
// 3 = Admin
```

## Troubleshooting

### "This is the Admin account" message appears?
- ✅ Working as intended
- Create a new MetaMask account (see Step 1)

### New account shows "Already registered"?
- Check if you used this address before
- Create another new account
- Or use: Account → Import account (with different private key)

### Transaction fails with new account?
- Ensure account has Sepolia ETH
- Check you're on Sepolia network in MetaMask
- Verify contract address is correct

### Can't see new account in app?
- Refresh the page after switching accounts in MetaMask
- Clear browser cache if needed
- Check browser console for errors
