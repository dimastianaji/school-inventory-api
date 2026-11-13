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

// My Loan Routes (User)
router.get(
    '/my',
    protect,
    loanController.getMyLoans
);


 // User Return Management
router.get(
    '/my/returns',
    protect,
    loanController.getMyReturns
);

router.get(
    '/my/returns/:id',
    protect,
    loanController.getMyReturnById
);

router.get(
    '/my/:id',
    protect,
    loanController.getMyLoanById
);


// Admin Routes
router.get(
    '/',
    protect,
    restrictTo('admin'),
    loanController.getAllLoans
);


 // Admin Return Management
router.get(
    '/returns',
    protect,
    restrictTo('admin'),
    loanController.getAllReturns
);

router.get(
    '/returns/:id',
    protect,
    restrictTo('admin'),
    loanController.getReturnById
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

 // User Routes
router.patch('/my/:id/return', protect, loanController.requestLoanReturn);

// Admin Return Routes
router.patch(
    '/:id/return/approve',
    protect,
    restrictTo('admin'),
    loanController.approveLoanReturn
);

router.patch(
    '/:id/return/reject',
    protect,
    restrictTo('admin'),
    loanController.rejectLoanReturn
);

module.exports = router;