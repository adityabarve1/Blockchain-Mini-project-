# Fixing MetaMask Network Connection Issues

If your MetaMask is trying to make transactions on Ethereum Mainnet instead of Sepolia testnet, follow these steps:

## 1. Manually Switch Networks in MetaMask

1. Open MetaMask by clicking the extension icon in your browser
2. At the top of the MetaMask popup, you'll see a dropdown that probably says "Ethereum Mainnet"
3. Click on this dropdown to see a list of networks
4. Select "Sepolia Test Network" from the list
   - If you don't see Sepolia, click "Show/hide test networks" at the bottom of the network list and enable test networks

## 2. Verify Your Connection with Developer Console

1. After starting your application, open your browser's developer console:
   - Chrome/Edge: Press F12 or right-click and select "Inspect" > "Console" tab
   - Firefox: Press F12 or right-click and select "Inspect Element" > "Console" tab
   - Safari: Enable developer menu in preferences, then right-click and select "Inspect Element"

2. Copy and paste the entire contents of the `check_network.js` file into the console and press Enter
3. The script will show if you're connected to the correct network and your account balance

## 3. Force Reload Your Application

1. Close your application if it's running
2. Clear your browser cache:
   - Chrome/Edge: Settings > Privacy and security > Clear browsing data
   - Firefox: Options > Privacy & Security > Clear Data
   - Safari: Preferences > Privacy > Manage Website Data > Remove All

3. Restart your browser
4. Open your application again (the updated Web3Context.tsx will now attempt to switch to Sepolia automatically)

## 4. Check Your Transaction Settings

When a transaction popup appears in MetaMask:

1. Look at the "Network" field - it should say "Sepolia Test Network"
2. If it shows "Ethereum Mainnet" or any other network, REJECT the transaction
3. Follow steps above to switch to Sepolia, then try again
4. Make sure the "To" address matches your contract: `0x7EF2e0048f5bAeDe046f6BF797943daF4ED8CB47`

## 5. Get Test ETH for Sepolia

Remember that you need test ETH on the Sepolia network to make transactions:

1. Visit [https://sepoliafaucet.com/](https://sepoliafaucet.com/)
2. Connect with GitHub or Alchemy account
3. Enter your wallet address
4. Receive free test ETH (may take a few minutes to arrive)

## Troubleshooting

If you're still having issues:
- Make sure MetaMask is up to date
- Try using the "Reset Account" feature in MetaMask settings (this will clear transaction history but not your balance)
- Check the browser console for specific error messages
- Make sure you're using the correct contract address in your code