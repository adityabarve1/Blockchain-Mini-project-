import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  Typography, 
  Alert, 
  Grid as MuiGrid, 
  Divider, 
  CircularProgress,
  Chip,
  Stack,
  Link,
  useTheme
} from '@mui/material';
import { useWeb3 } from '../context/Web3Context';
import { useNavigate } from 'react-router-dom';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

const Grid = MuiGrid as any; // Type assertion to fix the TypeScript error

const MetaMaskConnector = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [networkMessage, setNetworkMessage] = useState<string>('');
  const { account, loading, error, userRole } = useWeb3();

  const connectToMetaMask = async () => {
    try {
      if (window.ethereum) {
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        // Check current network
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        console.log("Connected to chain ID:", chainId);
        
        // If not on Sepolia, try to switch to it
        if (chainId !== '0xaa36a7') { // Sepolia test network
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: '0xaa36a7' }], // Sepolia
            });
            setNetworkMessage('Successfully switched to Sepolia Test Network');
          } catch (switchError: any) {
            // This error code indicates that the chain has not been added to MetaMask
            if (switchError.code === 4902) {
              try {
                await window.ethereum.request({
                  method: 'wallet_addEthereumChain',
                  params: [
                    {
                      chainId: '0xaa36a7',
                      chainName: 'Sepolia Test Network',
                      rpcUrls: ['https://sepolia.infura.io/v3/'],
                      blockExplorerUrls: ['https://sepolia.etherscan.io'],
                      nativeCurrency: {
                        name: 'SepoliaETH',
                        symbol: 'ETH',
                        decimals: 18,
                      },
                    },
                  ],
                });
                setNetworkMessage('Added and switched to Sepolia Test Network');
              } catch (addError) {
                setNetworkMessage('Could not add Sepolia network. Please add it manually in MetaMask.');
                console.error('Error adding Sepolia network', addError);
              }
            } else {
              setNetworkMessage('Please switch to Sepolia Test Network manually in MetaMask');
              console.error('Error switching network', switchError);
            }
          }
        } else {
          setNetworkMessage('Connected to Sepolia Test Network');
        }
      } else {
        alert('Please install MetaMask to use this application');
      }
    } catch (err) {
      console.error('Error connecting to MetaMask:', err);
    }
  };

  return (
    <Box sx={{ p: 0 }}>
      <Grid container>
        <Grid item xs={12} md={6} sx={{ 
          bgcolor: theme.palette.primary.main, 
          color: 'white',
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <Box sx={{ mb: 2 }}>
            <AccountBalanceWalletIcon sx={{ fontSize: 48 }} />
          </Box>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
            Blockchain Connection
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Connect your MetaMask wallet to access your secure mental health records on the Sepolia network.
          </Typography>
          <Chip 
            label="Smart Contract Deployed on Sepolia Testnet"
            sx={{ 
              bgcolor: 'rgba(255,255,255,0.2)', 
              color: 'white',
              alignSelf: 'flex-start'
            }}
          />
        </Grid>
        
        <Grid item xs={12} md={6} sx={{ p: 4, bgcolor: 'background.paper' }}>
          {networkMessage && (
            <Alert 
              severity="info" 
              sx={{ mb: 3 }}
              icon={<CheckCircleIcon fontSize="inherit" />}
            >
              {networkMessage}
            </Alert>
          )}
          
          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={40} />
              <Typography sx={{ ml: 2 }}>
                Connecting to blockchain...
              </Typography>
            </Box>
          ) : error ? (
            <Box>
              <Alert severity="error" sx={{ mb: 3 }} icon={<ErrorIcon fontSize="inherit" />}>
                {error}
              </Alert>
              <Button 
                variant="contained" 
                color="primary" 
                onClick={connectToMetaMask}
                startIcon={<AccountBalanceWalletIcon />}
                size="large"
                fullWidth
              >
                Retry Connection
              </Button>
            </Box>
          ) : !account ? (
            <Box>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Connect Your Wallet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                You'll need test ETH from a Sepolia faucet to interact with the blockchain contract.
              </Typography>
              
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button 
                  variant="contained" 
                  color="primary" 
                  onClick={connectToMetaMask}
                  startIcon={<AccountBalanceWalletIcon />}
                  size="large"
                  fullWidth
                >
                  Connect MetaMask
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  href="https://sepoliafaucet.com/"
                  target="_blank"
                  startIcon={<OpenInNewIcon />}
                  size="large"
                  fullWidth
                >
                  Get Test ETH
                </Button>
              </Stack>
              
              <Divider sx={{ my: 3 }}>
                <Chip label="Contract Info" />
              </Divider>
              
              <Typography variant="body2" color="text.secondary">
                Contract Address: <Typography component="span" fontWeight="bold" color="text.primary">0x7EF2e0048f5bAeDe046f6BF797943daF4ED8CB47</Typography>
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                <Link 
                  href="https://sepolia.etherscan.io/address/0x7EF2e0048f5bAeDe046f6BF797943daF4ED8CB47" 
                  target="_blank"
                  sx={{ display: 'flex', alignItems: 'center', width: 'fit-content' }}
                >
                  View on Etherscan <OpenInNewIcon sx={{ fontSize: 16, ml: 0.5 }} />
                </Link>
              </Typography>
            </Box>
          ) : (
            <Box>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <CheckCircleIcon color="success" />
                <Typography variant="h6">
                  Wallet Connected
                </Typography>
              </Stack>
              
              <Box sx={{ 
                p: 2, 
                bgcolor: theme.palette.grey[50], 
                borderRadius: 1,
                border: `1px solid ${theme.palette.grey[200]}`
              }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Connected Account:
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    wordBreak: 'break-all', 
                    fontFamily: 'monospace',
                    fontWeight: 'bold' 
                  }}
                >
                  {account}
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Link 
                    href={`https://sepolia.etherscan.io/address/${account}`} 
                    target="_blank"
                    sx={{ display: 'flex', alignItems: 'center', width: 'fit-content' }}
                  >
                    View account on Etherscan <OpenInNewIcon sx={{ fontSize: 16, ml: 0.5 }} />
                  </Link>
                </Box>
              </Box>
              
              <Chip 
                label="Sepolia Testnet" 
                color="success" 
                icon={<CheckCircleIcon />}
                sx={{ mt: 2 }}
              />

              {userRole === 'none' && (
                <Box sx={{ mt: 3 }}>
                  <Button 
                    variant="contained" 
                    color="primary"
                    onClick={() => navigate('/register')}
                    fullWidth
                  >
                    Continue to Registration
                  </Button>
                  <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                    New here? Register as a patient or therapist to get started.
                  </Typography>
                </Box>
              )}

              {userRole !== 'none' && (
                <Box sx={{ mt: 3 }}>
                  <Button 
                    variant="contained" 
                    color="primary"
                    onClick={() => navigate(
                      userRole === 'patient' ? '/patient' : 
                      userRole === 'therapist' ? '/therapist' : 
                      '/admin'
                    )}
                    fullWidth
                  >
                    Go to Dashboard
                  </Button>
                  <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                    Welcome back! Continue to your {userRole} dashboard.
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default MetaMaskConnector;