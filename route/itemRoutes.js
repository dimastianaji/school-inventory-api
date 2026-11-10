const express = require('express');

const itemController = require('../controller/itemController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateCreateItem,
    validateUpdateItem,
    validateItemId,
    validateItemQuery,
    validateRequest
} = require('../validator/itemValidator');

const router = express.Router();

// Public Routes
router.get(
    '/',
    validateItemQuery,
    validateRequest,
    itemController.getAllItems
);

router.get(
    '/:id',
    validateItemId,
    validateRequest,
    itemController.getItem
);

// Admin Only Routes
router.post(
    '/',
    protect,
    restrictTo('admin'),
    validateCreateItem,
    validateRequest,
    itemController.createItem
);

router.put(
    '/:id',
    protect,
    restrictTo('admin'),
    validateItemId,
    validateUpdateItem,
    validateRequest,
    itemController.updateItem
);

router.delete(
    '/:id',
    protect,
    restrictTo('admin'),
    validateItemId,
    validateRequest,
    itemController.deleteItem
);

module.exports = router;