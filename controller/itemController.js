const Item = require('../model/Item');
const Category = require('../model/Category');
const AppError = require('../util/AppError');
const catchAsync = require('../util/catchAsync');
const createActivityLog = require('../service/activityLogService');

// Get All Items
exports.getAllItems = catchAsync(async (req, res, next) => {
    const {
        search,
        category,
        condition,
        sort = '-created_at',
        page = 1,
        limit = 10
    } = req.query;

    const filter = {
        archived: false
    };

    // Search by name, description, or location
    if (search) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        filter.$or = [
            { name: { $regex: escapedSearch, $options: 'i' } },
            { description: { $regex: escapedSearch, $options: 'i' } },
            { location: { $regex: escapedSearch, $options: 'i' } }
        ];
    }

    // Filter by category
    if (category) {
        filter.category = category;
    }

    // Filter by condition
    if (condition) {
        filter.condition = condition;
    }

    // Allowed sorting fields
    const allowedSortFields = [
        'name',
        'created_at',
        'updated_at',
        'quantity',
        'condition'
    ];

    const sortField = sort.startsWith('-') ? sort.substring(1) : sort;

    if (!allowedSortFields.includes(sortField)) {
        return next(new AppError('Parameter sort tidak valid', 400));
    }

    // Pagination
    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const currentLimit = Math.min(
        Math.max(parseInt(limit, 10) || 10, 1),
        100
    );

    const skip = (currentPage - 1) * currentLimit;

    const [items, totalItems] = await Promise.all([
        Item.find(filter)
            .populate('category', 'name description')
            .sort(sort)
            .skip(skip)
            .limit(currentLimit),

        Item.countDocuments(filter)
    ]);

    res.status(200).json({
        status: 'success',
        results: items.length,
        pagination: {
            currentPage,
            totalPages: Math.ceil(totalItems / currentLimit),
            totalItems,
            limit: currentLimit
        },
        data: {
            items
        }
    });
});

// Get Single Item
exports.getItem = catchAsync(async (req, res, next) => {
    const item = await Item.findOne({
        _id: req.params.id,
        archived: false
    }).populate('category', 'name description');

    if (!item) {
        return next(new AppError('Item tidak ditemukan', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            item
        }
    });
});

// Create Item
exports.createItem = catchAsync(async (req, res, next) => {
    const category = await Category.findOne({
        _id: req.body.category,
        archived: false
    });

    if (!category) {
        return next(new AppError('Kategori tidak ditemukan atau sudah diarsipkan', 404));
    }

    const item = await Item.create({
        name: req.body.name,
        description: req.body.description,
        category: req.body.category,
        quantity: req.body.quantity,
        condition: req.body.condition,
        location: req.body.location,
        created_by: req.user._id,
        updated_by: req.user._id
    });

    await item.populate('category', 'name description');

    // Catat aktivitas pembuatan item
    await createActivityLog({
        user: req.user._id,
        action: 'create',
        resource: 'Item',
        resource_id: item._id,
        description: `Admin berhasil menambahkan item ${item.name}`,
        ip_address: req.ip
    });

    res.status(201).json({
        status: 'success',
        message: 'Item berhasil dibuat',
        data: {
            item
        }
    });
});

// Update Item
exports.updateItem = catchAsync(async (req, res, next) => {
    const item = await Item.findOne({
        _id: req.params.id,
        archived: false
    });

    if (!item) {
        return next(new AppError('Item tidak ditemukan', 404));
    }

    if (req.body.category !== undefined) {
        const category = await Category.findOne({
            _id: req.body.category,
            archived: false
        });

        if (!category) {
            return next(new AppError('Kategori tidak ditemukan atau sudah diarsipkan', 404));
        }

        item.category = req.body.category;
    }

    const allowedFields = [
        'name',
        'description',
        'quantity',
        'condition',
        'location'
    ];

    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            item[field] = req.body[field];
        }
    });

    item.updated_by = req.user._id;

    await item.save();
    await item.populate('category', 'name description');

    // Catat aktivitas pembaruan item
    await createActivityLog({
        user: req.user._id,
        action: 'update',
        resource: 'Item',
        resource_id: item._id,
        description: `Admin berhasil memperbarui item ${item.name}`,
        ip_address: req.ip
    });

    res.status(200).json({
        status: 'success',
        message: 'Item berhasil diperbarui',
        data: {
            item
        }
    });
});

// Delete Item (Soft Delete)
exports.deleteItem = catchAsync(async (req, res, next) => {
    const item = await Item.findOne({
        _id: req.params.id,
        archived: false
    });

    if (!item) {
        return next(new AppError('Item tidak ditemukan', 404));
    }

    item.archived = true;
    item.updated_by = req.user._id;

    await item.save();

    // Catat aktivitas pengarsipan item
    await createActivityLog({
        user: req.user._id,
        action: 'delete',
        resource: 'Item',
        resource_id: item._id,
        description: `Admin berhasil mengarsipkan item ${item.name}`,
        ip_address: req.ip
    });

    res.status(200).json({
        status: 'success',
        message: 'Item berhasil diarsipkan'
    });
});
