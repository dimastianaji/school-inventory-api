const mongoose = require('mongoose');
const ActivityLog = require('../model/ActivityLog');
const AppError = require('../util/AppError');
const catchAsync = require('../util/catchAsync');

exports.receiveActivity = catchAsync(async (req, res, next) => {
    const {
        action,
        resource,
        resource_id,
        description
    } = req.body;

    // Validasi action
    const allowedActions = [
        'register',
        'login',
        'logout',
        'create',
        'update',
        'delete',
        'approve',
        'reject',
        'return',
        'verify'
    ];

    if (!action || !allowedActions.includes(action)) {
        return next(
            new AppError('Jenis aktivitas tidak valid.', 400)
        );
    }

    // Validasi resource
    const allowedResources = [
        'User',
        'Category',
        'Item',
        'Loan',
        'Return'
    ];

    if (!resource || !allowedResources.includes(resource)) {
        return next(
            new AppError('Jenis resource tidak valid.', 400)
        );
    }

    // Validasi description
    if (
        typeof description !== 'string' ||
        !description.trim()
    ) {
        return next(
            new AppError('Deskripsi aktivitas wajib diisi.', 400)
        );
    }

    // Validasi resource_id jika dikirim
    if (
        resource_id !== undefined &&
        resource_id !== null &&
        (
            typeof resource_id !== 'string' ||
            !/^[0-9a-fA-F]{24}$/.test(resource_id) ||
            !mongoose.Types.ObjectId.isValid(resource_id)
        )
    ) {
        return next(
            new AppError('Resource ID tidak valid.', 400)
        );
    }

    // Simpan aktivitas eksternal
    const activity = await ActivityLog.create({
        user: null,
        action,
        resource,
        resource_id: resource_id || null,
        description: description.trim(),
        ip_address: req.ip,
        created_by: null,
        updated_by: null
    });

    res.status(201).json({
        status: 'success',
        message: 'Aktivitas eksternal berhasil dicatat',
        data: {
            activity
        }
    });
});