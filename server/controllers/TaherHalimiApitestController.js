const {
  getNetworkInfo,
  getTokenInfo,
  getTokenBalance,
  getEthBalance,
  getRecentTransfers,
} = require('../services/TaherHalimiApitestService');

// @desc    Get connected network info (chainId, block number, network name)
// @route   GET /api/taherhalimi-apitest/network
// @access  Public

exports.networkInfo = async (req, res) => {
  try {
    console.log('>>> networkInfo hit');  // ← add this line
    const data = await getNetworkInfo();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('[TaherHalimiApitest] Error fetching network info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch network info.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// @desc    Get ERC-20 token metadata (name, symbol, decimals, totalSupply)
// @route   GET /api/taherhalimi-apitest/token/:address
// @access  Public
exports.tokenInfo = async (req, res) => {
  try {
    const { address } = req.params;
    const data = await getTokenInfo(address);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('[TaherHalimiApitest] Error fetching token info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch token info. Check the contract address.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// @desc    Get ERC-20 token balance of a wallet
// @route   GET /api/taherhalimi-apitest/token/:address/balance?wallet=0x...
// @access  Public
exports.tokenBalance = async (req, res) => {
  try {
    const { address } = req.params;
    const { wallet }  = req.query;

    if (!wallet) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a wallet address as ?wallet=0x...',
      });
    }

    const data = await getTokenBalance(address, wallet);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('[TaherHalimiApitest] Error fetching token balance:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch token balance.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// @desc    Get native ETH balance of a wallet
// @route   GET /api/taherhalimi-apitest/eth-balance/:wallet
// @access  Public
exports.ethBalance = async (req, res) => {
  try {
    const { wallet } = req.params;
    const data = await getEthBalance(wallet);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('[TaherHalimiApitest] Error fetching ETH balance:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ETH balance.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// @desc    Get recent ERC-20 Transfer events
// @route   GET /api/taherhalimi-apitest/token/:address/transfers?blockRange=1000
// @access  Public
exports.recentTransfers = async (req, res) => {
  try {
    const { address }   = req.params;
    const blockRange    = parseInt(req.query.blockRange) || 1000;
    const data          = await getRecentTransfers(address, blockRange);
    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error('[TaherHalimiApitest] Error fetching transfers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transfer events.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};
