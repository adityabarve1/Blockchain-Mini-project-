import React, { createContext, useContext, useState, useEffect } from 'react';
import Web3 from 'web3';
import { Contract } from 'web3-eth-contract';
import { AbiItem } from 'web3-utils';
import MentalHealthCare from '../contracts/MentalHealthCare.json';
import { getContractAddress, getNetworkName } from '../config/contracts';

// Type for Contract instance
type ContractInstance = Contract<AbiItem[]>;

declare global {
  interface Window {
    ethereum: any;
  }
}

// User role type
export type UserRole = 'none' | 'patient' | 'therapist' | 'admin';

interface UserData {
  name: string;
  isRegistered: boolean;
  // Add more user data fields as needed
}

interface Web3ContextType {
  web3: Web3 | null;
  contract: ContractInstance | null;
  account: string | null;
  loading: boolean;
  error: string | null;
  userRole: UserRole;
  userData: UserData | null;
  checkUserRole: () => Promise<UserRole>;
  refreshUserData: () => Promise<void>;
  logout: () => void;
}

const Web3Context = createContext<Web3ContextType>({
  web3: null,
  contract: null,
  account: null,
  loading: true,
  error: null,
  userRole: 'none',
  userData: null,
  checkUserRole: async () => {
    throw new Error('Web3Context not initialized');
  },
  refreshUserData: async () => {
    throw new Error('Web3Context not initialized');
  },
  logout: () => {
    throw new Error('Web3Context not initialized');
  },
});

export const useWeb3 = () => useContext(Web3Context);

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [contract, setContract] = useState<ContractInstance | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>(() => {
    // Try to restore user role from sessionStorage for persistence
    const savedRole = sessionStorage.getItem('userRole');
    return (savedRole as UserRole) || 'none';
  });
  const [userData, setUserData] = useState<UserData | null>(() => {
    // Try to restore user data from sessionStorage
    const savedData = sessionStorage.getItem('userData');
    return savedData ? JSON.parse(savedData) : null;
  });

  // Check user role using the smart contract's getUserRole function
  const checkUserRoleInternal = async (contractInstance: ContractInstance, address: string): Promise<UserRole> => {
    try {
      const roleNumber: any = await contractInstance.methods.getUserRole(address).call();
      console.log('User role from contract:', roleNumber, 'for address:', address);
      
      // Convert role number to role string
      // 0 = none, 1 = patient, 2 = therapist, 3 = admin
      let role: UserRole = 'none';
      const roleStr = String(roleNumber);
      
      if (roleStr === '3') {
        role = 'admin';
      } else if (roleStr === '2') {
        role = 'therapist';
      } else if (roleStr === '1') {
        role = 'patient';
      } else {
        role = 'none';
      }
      
      setUserRole(role);
      sessionStorage.setItem('userRole', role);
      return role;
    } catch (error) {
      console.error("Error checking user role:", error);
      setUserRole('none');
      sessionStorage.setItem('userRole', 'none');
      return 'none';
    }
  };

  // Refresh user data based on their role
  const refreshUserDataInternal = async (contractInstance: ContractInstance, address: string, role: UserRole): Promise<UserData | null> => {
    if (!address || !contractInstance || role === 'none') {
      setUserData(null);
      return null;
    }

    try {
      let userData: UserData | null = null;
      
      if (role === 'patient') {
        const patient: any = await contractInstance.methods.patients(address).call();
        userData = {
          name: patient.name || 'Patient',
          isRegistered: Boolean(patient.isRegistered),
        };
      } else if (role === 'therapist') {
        const therapist: any = await contractInstance.methods.therapists(address).call();
        userData = {
          name: therapist.name || 'Therapist',
          isRegistered: Boolean(therapist.isVerified),
        };
      } else if (role === 'admin') {
        // Admin doesn't have specific data in the contract, we just set a name
        userData = {
          name: 'Administrator',
          isRegistered: true,
        };
      }
      
      setUserData(userData);
      return userData;
    } catch (error) {
      console.error("Error fetching user data:", error);
      setUserData(null);
      return null;
    }
  };  // Public method to check user role
  const checkUserRole = async (): Promise<UserRole> => {
    if (!contract || !account) {
      setUserRole('none');
      sessionStorage.removeItem('userRole');
      return 'none';
    }
    
    const role = await checkUserRoleInternal(contract, account);
    setUserRole(role);
    
    // Save to session storage for persistence across page reloads
    sessionStorage.setItem('userRole', role);
    return role;
  };

  // Public method to refresh user data
  const refreshUserData = async (): Promise<void> => {
    if (!contract || !account || userRole === 'none') {
      setUserData(null);
      sessionStorage.removeItem('userData');
      return;
    }
    
    try {
      const data = await refreshUserDataInternal(contract, account, userRole);
      if (data) {
        // Save to session storage for persistence
        sessionStorage.setItem('userData', JSON.stringify(data));
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
    }
  };

  // Logout function
  const logout = () => {
    // We can't disconnect from MetaMask programmatically,
    // but we can reset our app's state
    setUserRole('none');
    setUserData(null);
    
    // Clear session storage
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userData');
  };

  // Initialize Web3 and connect to MetaMask
  useEffect(() => {
    const initializeWeb3 = async () => {
      setLoading(true);
      try {
        // Check if MetaMask is installed
        if (typeof window.ethereum !== 'undefined') {
          // Create Web3 instance
          const web3Instance = new Web3(window.ethereum);
          setWeb3(web3Instance);

          // Request account access
          const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
          setAccount(accounts[0]);

          // Set up contract
          const networkId = await web3Instance.eth.net.getId();
          console.log('Connected to network:', getNetworkName(Number(networkId)), 'ID:', networkId);
          
          const contractAddress = getContractAddress(Number(networkId));
          console.log('Using contract address:', contractAddress);
          
          const contractInstance = new web3Instance.eth.Contract(
            MentalHealthCare.abi as AbiItem[],
            contractAddress
          ) as unknown as ContractInstance;
          setContract(contractInstance);

          // Check user role
          if (accounts[0]) {
            const role = await checkUserRoleInternal(contractInstance, accounts[0]);
            setUserRole(role);
            sessionStorage.setItem('userRole', role);

            if (role !== 'none') {
              const userData = await refreshUserDataInternal(contractInstance, accounts[0], role);
              if (userData) {
                sessionStorage.setItem('userData', JSON.stringify(userData));
              }
            }
          }
          
          // Expose contract and account to window for debugging
          if (process.env.NODE_ENV === 'development') {
            (window as any).contract = contractInstance;
            (window as any).account = accounts[0];
            console.log('Debug: window.contract and window.account are now available');
          }
        }
      } catch (error) {
        console.error("Error initializing web3:", error);
        setError("Failed to initialize Web3. Please make sure MetaMask is installed and unlocked.");
      } finally {
        setLoading(false);
      }
    };

    initializeWeb3();

    // Listen for account changes in MetaMask
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', async (accounts: string[]) => {
        console.log('Account changed to:', accounts[0]);
        setAccount(accounts[0]);
        setUserRole('none');
        setUserData(null);
        sessionStorage.removeItem('userRole');
        sessionStorage.removeItem('userData');
        
        // Check role for new account
        if (contract && accounts[0]) {
          const role = await checkUserRoleInternal(contract, accounts[0]);
          setUserRole(role);
          sessionStorage.setItem('userRole', role);
          
          if (role !== 'none') {
            const userData = await refreshUserDataInternal(contract, accounts[0], role);
            if (userData) {
              sessionStorage.setItem('userData', JSON.stringify(userData));
            }
          }
        }
      });

      // Listen for network changes
      window.ethereum.on('chainChanged', () => {
        console.log('Network changed, reloading...');
        window.location.reload();
      });
    }

    // Cleanup listeners on unmount
    return () => {
      if (window.ethereum && window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', () => {});
        window.ethereum.removeListener('chainChanged', () => {});
      }
    };
  }, []);

  return (
    <Web3Context.Provider value={{ 
      web3, 
      contract, 
      account, 
      loading, 
      error,
      userRole,
      userData,
      checkUserRole,
      refreshUserData,
      logout
    }}>
      {children}
    </Web3Context.Provider>
  );
};

export default Web3Context;