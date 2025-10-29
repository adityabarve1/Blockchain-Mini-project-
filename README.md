# Mental Health DApp

This is a blockchain-based application for managing mental health records securely using Ethereum smart contracts.

## Prerequisites

1. Node.js (v14 or higher)
2. Metamask (browser extension)
3. Web browser (Chrome, Firefox, etc.)

## Setup Instructions (Using Remix IDE)

1. **Access Remix IDE**
   - Go to [Remix IDE](https://remix.ethereum.org/)

2. **Deploy Smart Contract**
   - In Remix, create a new file and name it `MentalHealthCare.sol`
   - Copy and paste the smart contract from `/contracts/MentalHealthCare.sol`
   - Compile the contract with Solidity compiler v0.8.19
   - Deploy the contract using the "Deploy & Run Transactions" tab
   - Choose "Injected Provider - Metamask" as the environment
   - Connect to the Sepolia Test Network via MetaMask
   - Deploy the contract and save the deployed contract address

3. **Configure the React Application**
   - Update the contract address in `/client/src/context/Web3Context.tsx`
   - Replace `0xYOUR_REMIX_CONTRACT_ADDRESS` with your actual deployed contract address

4. **Install client dependencies and start the application**
   ```bash
   cd client
   npm install
   npm start
   ```

5. **Get Test ETH for Sepolia**
   - Visit [Sepolia Faucet](https://sepoliafaucet.com/)
   - Request test ETH for your MetaMask account

## Features

- Secure storage of mental health records on the blockchain
- Role-based access control (Admin, Therapists, Patients)
- Patient data privacy and consent management
- Record creation and management by authorized therapists
- Patient access control over their records

## Smart Contract Structure

The main smart contract (`MentalHealth.sol`) includes:

- Patient records management
- Therapist registration system
- Access control mechanisms
- Event logging for important actions

## Security Features

- Role-based access control
- Patient consent management
- Data encryption
- Immutable audit trail
- Privacy-preserving record access

## License

MIT