# ✅ UPDATE CONTRACT ADDRESS AFTER REMIX DEPLOYMENT

Since you've deployed the contract on Remix, follow these simple steps:

## 🎯 Quick Steps

### 1. Copy Your Contract Address from Remix
After deploying in Remix, copy the contract address that appears under "Deployed Contracts"

### 2. Update the Config File

Open this file:
```
/Users/adityabarve/Desktop/BCT_miniproject/client/src/config/contracts.ts
```

Find this section and replace with YOUR contract address:

```typescript
export const CONTRACT_ADDRESSES: { [key: number]: string } = {
  // Replace ALL instances with YOUR address from Remix
  [NETWORKS.SEPOLIA]: 'YOUR_REMIX_CONTRACT_ADDRESS_HERE',
  [NETWORKS.GANACHE]: 'YOUR_REMIX_CONTRACT_ADDRESS_HERE',
  [NETWORKS.LOCALHOST]: 'YOUR_REMIX_CONTRACT_ADDRESS_HERE',
};
```

**Example:**
```typescript
export const CONTRACT_ADDRESSES: { [key: number]: string } = {
  [NETWORKS.SEPOLIA]: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
  [NETWORKS.GANACHE]: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
  [NETWORKS.LOCALHOST]: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
};
```

### 3. Restart Your React App

```bash
cd /Users/adityabarve/Desktop/BCT_miniproject/client
npm start
```

### 4. Clear Browser Cache

In your browser:
1. Open DevTools (F12)
2. Go to Application tab
3. Clear Storage (localStorage & sessionStorage)
4. Hard refresh: Cmd+Shift+R

### 5. Check Console

You should see:
```
Connected to network: Sepolia Testnet ID: 11155111
Using contract address: 0xYourAddressHere
```

### 6. Register & Login

1. Make sure MetaMask is connected to the same network where you deployed
2. Register a new user (both Supabase and Blockchain)
3. Login with those credentials

## ✅ That's it!

The app will now use your Remix-deployed contract with all the improvements including the `getUserRole` function.

## 🔍 Verify It's Working

After login, check the console for:
```
User role from contract: 1 (or 2 or 3)
```

This confirms the new `getUserRole` function is working!

## ⚠️ Important Notes

- Make sure you deployed the UPDATED contract with `getUserRole` function
- The contract address is the ONLY thing you need to change
- Everything else is already configured
- Use the same MetaMask address for registration and login
