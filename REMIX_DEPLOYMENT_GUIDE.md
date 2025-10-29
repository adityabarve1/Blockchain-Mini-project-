# Remix Deployment Guide for Mental Health DApp

This guide provides step-by-step instructions for deploying the Mental Health smart contract using Remix IDE and connecting it to your React application.

## Step 1: Access Remix IDE

1. Go to [Remix IDE](https://remix.ethereum.org/) in your browser

## Step 2: Create a New Contract File

1. In the "File Explorer" panel (left sidebar), click the "+" button to create a new file
2. Name the file `MentalHealthCare.sol`
3. Copy the contents of your local `/contracts/MentalHealthCare.sol` file and paste it into Remix

## Step 3: Compile the Contract

1. Click on the "Solidity Compiler" tab in the left sidebar (icon looks like an "S")
2. Make sure the compiler version is set to `0.8.19` (to match your contract)
3. Click "Compile MentalHealthCare.sol"
4. Verify that there are no compilation errors

## Step 4: Deploy to Sepolia Test Network

1. Click on the "Deploy & Run Transactions" tab in the left sidebar (icon looks like a plug)
2. Change the environment to "Injected Provider - MetaMask"
3. MetaMask will prompt you to connect - allow the connection
4. Make sure you're connected to "Sepolia Test Network" in MetaMask
   - If not, follow the network switching steps in your React app or switch manually in MetaMask
5. Click the orange "Deploy" button
6. Confirm the transaction in MetaMask
7. Wait for the transaction to be mined (this may take a minute on Sepolia)

## Step 5: Get the Deployed Contract Address

1. Once deployed, the contract will appear under "Deployed Contracts" in Remix
2. Copy the contract address (it will be shown next to the contract name)
3. This is the address you will use in your React application

## Step 6: Update Your React Application

1. Open the file `/client/src/context/Web3Context.tsx`
2. Find the line with `const contractAddress = '0xYOUR_REMIX_CONTRACT_ADDRESS';`
3. Replace `0xYOUR_REMIX_CONTRACT_ADDRESS` with the actual address you copied from Remix
4. Save the file

## Step 7: Get Test ETH for Sepolia

To interact with your contract, you'll need some test ETH on the Sepolia network:

1. Visit [Sepolia Faucet](https://sepoliafaucet.com/)
2. Enter your MetaMask wallet address
3. Follow the instructions to receive test ETH
4. Wait for the transaction to be confirmed

## Step 8: Run Your React Application

1. Make sure you're in the client directory
   ```
   cd client
   ```
2. Install dependencies (if you haven't already)
   ```
   npm install
   ```
3. Start the application
   ```
   npm start
   ```
4. Your application should now connect to the deployed contract on Sepolia

## Troubleshooting

### MetaMask Connection Issues
- Make sure MetaMask is unlocked
- Check that you're on the Sepolia network
- If you see "Wrong Network" messages, follow the network switching prompts in your app

### Contract Interaction Issues
- Verify you have enough test ETH for transaction fees
- Double-check that the contract address in your React app matches the deployed address
- Check browser console for any specific error messages