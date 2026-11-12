const express = require('express');

const loanController = require('../controller/loanController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// User Routes
router.post(
    '/',
    protect,
    loanController.createLoan
);

module.exports = router;
