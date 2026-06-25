const { ethers } = require('ethers');

const ERC20_ABI = [
  { constant: true, inputs: [], name: 'name',        outputs: [{ type: 'string'  }], type: 'function' },
  { constant: true, inputs: [], name: 'symbol',      outputs: [{ type: 'string'  }], type: 'function' },
  { constant: true, inputs: [], name: 'decimals',    outputs: [{ type: 'uint8'   }], type: 'function' },
  { constant: true, inputs: [], name: 'totalSupply', outputs: [{ type: 'uint256' }], type: 'function' },
  {
    constant: true,
    inputs: [{ name: '_owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    type: 'function',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true,  name: 'from',  type: 'address' },
      { indexed: true,  name: 'to',    type: 'address' },
      { indexed: false, name: 'value', type: 'uint256' },
    ],
    name: 'Transfer',
    type: 'event',
  },
];

const timeout = (ms, msg) =>
  new Promise((_, reject) => setTimeout(() => reject(new Error(msg || `Timeout after ${ms}ms`)), ms));

// Create provider ONCE — reused across all requests
let provider;
const getProvider = () => {
  if (!provider) {
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'https://ethereum.publicnode.com';
    provider = new ethers.JsonRpcProvider(rpcUrl, {
      chainId: 1,
      name: 'mainnet'
    }, {
      staticNetwork: true,
      polling: false,
    });
    console.log('>>> Provider created:', rpcUrl);
  }
  return provider;
};

// @desc  Network info
const getNetworkInfo = async () => {
  const provider = getProvider();

  const [network, blockNumber] = await Promise.race([
    Promise.all([provider.getNetwork(), provider.getBlockNumber()]),
    timeout(10000),
  ]);

  const result = {
    chainId:     network.chainId.toString(),
    networkName: network.name,
    blockNumber,
  };

  console.log('\n════════════════════════════════════════');
  console.log('  [TaherHalimiApitest] Network Info');
  console.log('════════════════════════════════════════');
  console.table(result);

  return result;
};

// @desc  ERC-20 token metadata
const getTokenInfo = async (contractAddress) => {
  const provider = getProvider();
  const contract = new ethers.Contract(contractAddress, ERC20_ABI, provider);

  const [name, symbol, decimals, totalSupplyRaw] = await Promise.race([
    Promise.all([contract.name(), contract.symbol(), contract.decimals(), contract.totalSupply()]),
    timeout(10000),
  ]);

  const result = {
    address:              contractAddress,
    name,
    symbol,
    decimals:             Number(decimals),
    totalSupply:          totalSupplyRaw.toString(),
    totalSupplyFormatted: `${ethers.formatUnits(totalSupplyRaw, decimals)} ${symbol}`,
  };

  console.log('\n════════════════════════════════════════');
  console.log('  [TaherHalimiApitest] ERC-20 Token Info');
  console.log('════════════════════════════════════════');
  console.table(result);

  return result;
};

// @desc  ERC-20 token balance
const getTokenBalance = async (contractAddress, walletAddress) => {
  const provider = getProvider();
  const contract = new ethers.Contract(contractAddress, ERC20_ABI, provider);

  const [decimals, symbol, rawBalance] = await Promise.race([
    Promise.all([contract.decimals(), contract.symbol(), contract.balanceOf(walletAddress)]),
    timeout(10000),
  ]);

  const result = {
    wallet:           walletAddress,
    token:            contractAddress,
    rawBalance:       rawBalance.toString(),
    formattedBalance: `${ethers.formatUnits(rawBalance, decimals)} ${symbol}`,
  };

  console.log('\n════════════════════════════════════════');
  console.log('  [TaherHalimiApitest] ERC-20 Token Balance');
  console.log('════════════════════════════════════════');
  console.table(result);

  return result;
};

// @desc  Native ETH balance
const getEthBalance = async (walletAddress) => {
  const provider = getProvider();

  const weiBalance = await Promise.race([
    provider.getBalance(walletAddress),
    timeout(10000),
  ]);

  const result = {
    wallet:     walletAddress,
    weiBalance: weiBalance.toString(),
    ethBalance: `${ethers.formatEther(weiBalance)} ETH`,
  };

  console.log('\n════════════════════════════════════════');
  console.log('  [TaherHalimiApitest] Native ETH Balance');
  console.log('════════════════════════════════════════');
  console.table(result);

  return result;
};

// @desc  Recent Transfer events
const getRecentTransfers = async (contractAddress, blockRange = 50) => {
  const provider = getProvider();
  const contract  = new ethers.Contract(contractAddress, ERC20_ABI, provider);

  const [latestBlock, decimals, symbol] = await Promise.race([
    Promise.all([provider.getBlockNumber(), contract.decimals(), contract.symbol()]),
    timeout(10000),
  ]);

  const fromBlock = Math.max(0, latestBlock - blockRange);

  const events = await Promise.race([
    contract.queryFilter(contract.filters.Transfer(), fromBlock, latestBlock),
    timeout(20000),
  ]);

  const transfers = events.slice(-20).map((e) => ({
    blockNumber: e.blockNumber,
    txHash:      e.transactionHash,
    from:        e.args[0],
    to:          e.args[1],
    value:       `${ethers.formatUnits(e.args[2], decimals)} ${symbol}`,
  }));

  console.log('\n════════════════════════════════════════');
  console.log(`  [TaherHalimiApitest] Recent Transfers (last ${blockRange} blocks, max 20)`);
  console.log('════════════════════════════════════════');
  transfers.length ? console.table(transfers) : console.log('  No transfers found in range.');

  return transfers;
};

module.exports = {
  getNetworkInfo,
  getTokenInfo,
  getTokenBalance,
  getEthBalance,
  getRecentTransfers,
};
