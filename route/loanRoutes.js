const express = require('express');

const loanController = require('../controller/loanController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// User Routes
router.post(
    '/',
    protect,
    loanController.createLoan
);

// Admin Routes
router.get(
    '/',
    protect,
    restrictTo('admin'),
    loanController.getAllLoans
);

router.get(
    '/:id',
    protect,
    restrictTo('admin'),
    loanController.getLoanById
);

router.patch(
    '/:id/approve',
    protect,
    restrictTo('admin'),
    loanController.approveLoan
);

router.patch(
    '/:id/reject',
    protect,
    restrictTo('admin'),
    loanController.rejectLoan
);

module.exports = router;