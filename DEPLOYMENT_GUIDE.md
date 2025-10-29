# Contract Deployment Guide

## What Changed

We've updated the MentalHealthCare smart contract with the following improvements:

### New Functions Added:
1. `getUserRole(address)` - Returns user role (0=none, 1=patient, 2=therapist, 3=admin)
2. `transferAdmin(address)` - Transfer admin rights
3. `revokeTherapistAuthorization(address)` - Revoke therapist access
4. `getTherapistAppointments(address)` - View therapist's appointments
5. `getPatientDetails(address)` - Get patient information
6. `getTherapistDetails(address)` - Get therapist information

### New Events:
- TherapistVerified
- AppointmentStatusChanged
- TherapistAuthorizationRevoked
- AdminTransferred

### Security Improvements:
- Role exclusivity checks
- Timestamp validation for appointments
- Better access controls

## Deployment Steps

### Option 1: Using Ganache (Local Development)

1. **Start Ganache**
   ```bash
   # Open Ganache GUI or run:
   ganache-cli -p 8545
   ```

2. **Deploy Contract**
   ```bash
   cd /Users/adityabarve/Desktop/BCT_miniproject
   truffle migrate --reset
   ```

3. **Copy ABI** (already done)
   ```bash
   cp build/contracts/MentalHealthCare.json client/src/contracts/
   ```

4. **Restart your React app**
   ```bash
   cd client
   npm start
   ```

### Option 2: Using Remix IDE

1. Go to https://remix.ethereum.org
2. Create a new file: `MentalHealthCare.sol`
3. Copy the contract code from `/Users/adityabarve/Desktop/BCT_miniproject/contracts/MentalHealthCare.sol`
4. Compile with Solidity 0.8.19
5. Deploy using MetaMask (Injected Provider)
6. Copy the deployed contract address
7. Update your frontend with the new address

### Option 3: Deploy to Sepolia Testnet

1. **Get Sepolia ETH**
   - Use a faucet: https://sepoliafaucet.com

2. **Update truffle-config.js**
   ```javascript
   const HDWalletProvider = require('@truffle/hdwallet-provider');
   const MNEMONIC = 'your mnemonic here';
   const INFURA_KEY = 'your infura key';

   module.exports = {
     networks: {
       sepolia: {
         provider: () => new HDWalletProvider(MNEMONIC, `https://sepolia.infura.io/v3/${INFURA_KEY}`),
         network_id: 11155111,
         gas: 5500000,
       }
     }
   };
   ```

3. **Deploy**
   ```bash
   truffle migrate --network sepolia
   ```

## After Deployment

1. **Clear Browser Cache**
   - Clear localStorage and sessionStorage
   - Hard refresh (Cmd+Shift+R on Mac)

2. **Register a New User**
   - The contract state is fresh, so register again

3. **Test Login**
   - Should now work without errors

## Troubleshooting

### Error: "Out of Gas" or "Invalid ABI"
- **Solution**: Make sure you've copied the latest ABI and redeployed

### Error: "Cannot connect to network"
- **Solution**: Start Ganache or check your network connection

### Error: "Invalid email or password"
- **Solution**: Make sure you've registered in the database first

### Login Still Fails
1. Check console for detailed error messages
2. Verify MetaMask is connected to the correct network
3. Verify contract address matches deployed contract
4. Check that user exists in both Supabase AND blockchain

## Current Status

✅ Contract updated with improvements
✅ Contract compiled successfully
✅ ABI copied to client folder
✅ Web3Context updated to use getUserRole
⏳ Need to deploy contract
⏳ Need to register users on new contract
⏳ Need to test login flow

## Next Steps

1. Deploy the contract using one of the options above
2. Update contract address if needed
3. Clear browser storage
4. Register a test user
5. Test the login functionality
