// Configuration file for contract addresses

// Network IDs
export const NETWORKS = {
  LOCALHOST: 1337,
  GANACHE: 5777,
  SEPOLIA: 11155111,
  MAINNET: 1,
};

// Contract addresses for different networks
export const CONTRACT_ADDRESSES: { [key: number]: string } = {
  // Sepolia Testnet - UPDATE THIS with your deployed contract address from Remix
  [NETWORKS.SEPOLIA]: '0xe5afbdcc75059bf95a7a7fdd3d5707c9dbabece7',
  
  // Local development (Ganache)
  [NETWORKS.GANACHE]: '0xe5afbdcc75059bf95a7a7fdd3d5707c9dbabece7',
  
  // Localhost
  [NETWORKS.LOCALHOST]: '0xe5afbdcc75059bf95a7a7fdd3d5707c9dbabece7',
};

// Get contract address for current network
export const getContractAddress = (networkId: number): string => {
  const address = CONTRACT_ADDRESSES[networkId];
  
  if (!address) {
    console.warn(`No contract address configured for network ${networkId}`);
    // Return the Sepolia address as fallback
    return CONTRACT_ADDRESSES[NETWORKS.SEPOLIA];
  }
  
  return address;
};

// Network names for display
export const getNetworkName = (networkId: number): string => {
  switch (networkId) {
    case NETWORKS.MAINNET:
      return 'Ethereum Mainnet';
    case NETWORKS.SEPOLIA:
      return 'Sepolia Testnet';
    case NETWORKS.GANACHE:
      return 'Ganache (Local)';
    case NETWORKS.LOCALHOST:
      return 'Localhost';
    default:
      return `Unknown Network (${networkId})`;
  }
};
