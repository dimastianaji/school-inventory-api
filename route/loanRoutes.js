const express = require('express');

const loanController = require('../controller/loanController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateLoanId,
    validateCreateLoan,
    validateRequestReturn,
    validateRejectReturn,
    validateRequest
} = require('../validator/loanValidator');

const router = express.Router();

// User Routes
router.post(
    '/',
    protect,
    validateCreateLoan,
    validateRequest,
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
    validateLoanId,
    validateRequest,
    loanController.getMyReturnById
);

router.get(
    '/my/:id',
    protect,
    validateLoanId,
    validateRequest,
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
    validateLoanId,
    validateRequest,
    loanController.getReturnById
);

router.get(
    '/:id',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.getLoanById
);

// Loan Verification
router.patch(
    '/:id/approve',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.approveLoan
);

router.patch(
    '/:id/reject',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.rejectLoan
);

// User Return Request
router.patch(
    '/my/:id/return',
    protect,
    validateLoanId,
    validateRequestReturn,
    validateRequest,
    loanController.requestLoanReturn
);

// Admin Return Verification
router.patch(
    '/:id/return/approve',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.approveLoanReturn
);

router.patch(
    '/:id/return/reject',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRejectReturn,
    validateRequest,
    loanController.rejectLoanReturn
);

module.exports = router;