const express = require('express');

const categoryController = require('../controller/categoryController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateCreateCategory,
    validateUpdateCategory,
    validateCategoryId,
    validateRequest
} = require('../validator/categoryValidator');

const router = express.Router();

// Public Routes
router.get('/', categoryController.getAllCategories);

router.get(
    '/:id',
    validateCategoryId,
    validateRequest,
    categoryController.getCategory
);

// Admin Only Routes
router.post(
    '/',
    protect,
    restrictTo('admin'),
    validateCreateCategory,
    validateRequest,
    categoryController.createCategory
);

router.put(
    '/:id',
    protect,
    restrictTo('admin'),
    validateCategoryId,
    validateUpdateCategory,
    validateRequest,
    categoryController.updateCategory
);

router.delete(
    '/:id',
    protect,
    restrictTo('admin'),
    validateCategoryId,
    validateRequest,
    categoryController.deleteCategory
);

module.exports = router;
