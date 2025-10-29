// MetaMask Network Check Script
// This script helps verify that you are connected to the Sepolia testnet

function checkMetaMaskNetwork() {
  if (!window.ethereum) {
    console.error('MetaMask not installed!');
    return;
  }

  // Get the current chain ID
  window.ethereum.request({ method: 'eth_chainId' })
    .then(chainId => {
      console.log('Current chain ID:', chainId);
      
      if (chainId === '0xaa36a7') {
        console.log('✅ SUCCESS: Connected to Sepolia Test Network');
        
        // Get account info
        window.ethereum.request({ method: 'eth_accounts' })
          .then(accounts => {
            if (accounts.length > 0) {
              console.log('Connected account:', accounts[0]);
              
              // Get account balance
              window.ethereum.request({
                method: 'eth_getBalance',
                params: [accounts[0], 'latest']
              }).then(balanceHex => {
                const balanceWei = parseInt(balanceHex, 16);
                const balanceEth = balanceWei / 1e18;
                console.log('Account balance:', balanceEth.toFixed(4), 'ETH');
                
                if (balanceEth < 0.01) {
                  console.warn('⚠️ Low balance! You may need more test ETH to make transactions.');
                } else {
                  console.log('✅ Balance is sufficient for testing');
                }
              });
            } else {
              console.error('No accounts connected');
            }
          });
      } else {
        console.error('❌ ERROR: Not connected to Sepolia Test Network');
        console.log('Please switch to Sepolia (Chain ID 0xaa36a7) in MetaMask');
        
        // Try to switch networks
        window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }], // Sepolia
        }).then(() => {
          console.log('Successfully switched to Sepolia');
        }).catch(err => {
          console.error('Error switching to Sepolia:', err);
        });
      }
    });
}

// Run the check
checkMetaMaskNetwork();

// Instructions for running this script:
// 1. Open your application in the browser
// 2. Open Developer Console (F12)
// 3. Copy and paste this entire script into the console
// 4. Press Enter to run it