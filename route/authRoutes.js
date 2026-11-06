const express = require('express');
const authController = require('../controller/authController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateRegister,
    validateLogin,
    validateRequest
} = require('../validator/authValidator');

const router = express.Router();

// Register
router.post(
    '/register',
    validateRegister,
    validateRequest,
    authController.register
);

// Login
router.post(
    '/login',
    validateLogin,
    validateRequest,
    authController.login
);

// Get Current User
router.get('/me', protect, authController.me);

// Temporary Admin Access Test
router.get(
    '/admin-test',
    protect,
    restrictTo('admin'),
    (req, res) => {
        res.status(200).json({
            status: 'success',
            message: 'Akses admin berhasil',
            data: {
                user: req.user.name,
                role: req.user.role
            }
        });
    }
);

module.exports = router;