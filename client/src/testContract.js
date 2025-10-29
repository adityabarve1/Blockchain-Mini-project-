// Quick test script to verify contract is accessible
// Run this in browser console after updating contract address

async function testContract() {
  console.log('🔍 Testing Contract Connection...\n');
  
  try {
    // Check if MetaMask is available
    if (typeof window.ethereum === 'undefined') {
      console.error('❌ MetaMask not found!');
      return;
    }
    console.log('✅ MetaMask detected');
    
    // Get Web3
    const Web3 = require('web3');
    const web3 = new Web3(window.ethereum);
    
    // Get network
    const networkId = await web3.eth.net.getId();
    console.log('📡 Network ID:', networkId);
    
    // Get account
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    console.log('👤 Connected Account:', accounts[0]);
    
    // Import contract address from config
    const { getContractAddress, getNetworkName } = require('./config/contracts');
    const contractAddress = getContractAddress(Number(networkId));
    console.log('📝 Contract Address:', contractAddress);
    console.log('🌐 Network:', getNetworkName(Number(networkId)));
    
    // Import ABI
    const MentalHealthCare = require('./contracts/MentalHealthCare.json');
    
    // Create contract instance
    const contract = new web3.eth.Contract(MentalHealthCare.abi, contractAddress);
    console.log('✅ Contract instance created');
    
    // Test getUserRole function
    console.log('\n🧪 Testing getUserRole function...');
    const role = await contract.methods.getUserRole(accounts[0]).call();
    console.log('User Role:', role);
    console.log('Role Meaning:', 
      role === '0' ? 'Not Registered' :
      role === '1' ? 'Patient' :
      role === '2' ? 'Therapist' :
      role === '3' ? 'Admin' :
      'Unknown'
    );
    
    // Test admin address
    console.log('\n👑 Testing admin...');
    const adminAddress = await contract.methods.admin().call();
    console.log('Admin Address:', adminAddress);
    
    console.log('\n✅ All tests passed! Contract is working correctly.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Full error:', error);
  }
}

// Run the test
testContract();
