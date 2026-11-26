const express = require('express');

const activityLogController = require('../controller/activityLogController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateActivityLogQuery,
    validateRequest
} = require('../validator/activityLogValidator');

const router = express.Router();

// Admin Only Routes
router.get(
    '/',
    protect,
    restrictTo('admin'),
    validateActivityLogQuery,
    validateRequest,
    activityLogController.getAllActivityLogs
);

module.exports = router;