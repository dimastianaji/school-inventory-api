const Category = require('../model/Category');
const AppError = require('../util/AppError');
const catchAsync = require('../util/catchAsync');

// Get All Categories
exports.getAllCategories = catchAsync(async (req, res, next) => {
    const categories = await Category.find({
        archived: false
    }).sort({ name: 1 });

    res.status(200).json({
        status: 'success',
        results: categories.length,
        data: {
            categories
        }
    });
});

// Get Single Category
exports.getCategory = catchAsync(async (req, res, next) => {
    const category = await Category.findOne({
        _id: req.params.id,
        archived: false
    });

    if (!category) {
        return next(new AppError('Kategori tidak ditemukan', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            category
        }
    });
});

// Create Category
exports.createCategory = catchAsync(async (req, res, next) => {
    const category = await Category.create({
        name: req.body.name,
        description: req.body.description,
        created_by: req.user._id,
        updated_by: req.user._id
    });

    res.status(201).json({
        status: 'success',
        message: 'Kategori berhasil dibuat',
        data: {
            category
        }
    });
});

// Update Category
exports.updateCategory = catchAsync(async (req, res, next) => {
    const category = await Category.findOne({
        _id: req.params.id,
        archived: false
    });

    if (!category) {
        return next(new AppError('Kategori tidak ditemukan', 404));
    }

    if (req.body.name !== undefined) {
        category.name = req.body.name;
    }

    if (req.body.description !== undefined) {
        category.description = req.body.description;
    }

    category.updated_by = req.user._id;

    await category.save();

    res.status(200).json({
        status: 'success',
        message: 'Kategori berhasil diperbarui',
        data: {
            category
        }
    });
});

// Delete Category (Soft Delete)
exports.deleteCategory = catchAsync(async (req, res, next) => {
    const category = await Category.findOne({
        _id: req.params.id,
        archived: false
    });

    if (!category) {
        return next(new AppError('Kategori tidak ditemukan', 404));
    }

    category.archived = true;
    category.updated_by = req.user._id;

    await category.save();

    res.status(200).json({
        status: 'success',
        message: 'Kategori berhasil diarsipkan'
    });
});
