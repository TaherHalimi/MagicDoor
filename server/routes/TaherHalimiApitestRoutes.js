const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const {
  networkInfo,
  tokenInfo,
  tokenBalance,
  ethBalance,
  recentTransfers,
} = require('../controllers/TaherHalimiApitestController');

router.use((req, res, next) => { console.log('>>> TaherHalimi route hit:', req.path); next(); });

// Public routes — no auth required for read-only on-chain data
router.get('/network',                        networkInfo);
router.get('/token/:address',                 tokenInfo);
router.get('/token/:address/balance',         tokenBalance);
router.get('/token/:address/transfers',       recentTransfers);
router.get('/eth-balance/:wallet',            ethBalance);

module.exports = router;
