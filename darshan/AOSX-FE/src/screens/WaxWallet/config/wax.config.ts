// WAX Testnet Configuration (Development/Testing) - ACTIVE
export const WAX_TESTNET = {
  chainId: 'f16b1833c747c43682f4386fca9cbb327929334a762755ebec17f6f23c9b8a12',
  rpcEndpoints: [
    {
      protocol: 'https',
      host: 'waxtestnet.greymass.com',
      port: 443,
    },
    {
      protocol: 'https',
      host: 'testnet.waxsweden.org',
      port: 443,
    },
  ],
};

// Using TESTNET for development and testing
export const WAX_CHAIN = WAX_TESTNET;

// Helper to get RPC URL
export const getRpcUrl = () => {
  const endpoint = WAX_CHAIN.rpcEndpoints[0];
  return `${endpoint.protocol}://${endpoint.host}:${endpoint.port}`;
};

// Get backup RPC URL
export const getBackupRpcUrl = () => {
  if (WAX_CHAIN.rpcEndpoints.length > 1) {
    const endpoint = WAX_CHAIN.rpcEndpoints[1];
    return `${endpoint.protocol}://${endpoint.host}:${endpoint.port}`;
  }
  return getRpcUrl();
};

// Check if using testnet (always true now)
export const isTestnet = () => {
  return true; // Always testnet
};