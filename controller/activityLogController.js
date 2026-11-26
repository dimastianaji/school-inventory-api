const ActivityLog = require('../model/ActivityLog');
const AppError = require('../util/AppError');
const catchAsync = require('../util/catchAsync');

// Get All Activity Logs
exports.getAllActivityLogs = catchAsync(async (req, res, next) => {
    const {
        action,
        resource,
        user,
        start_date,
        end_date,
        sort = '-created_at',
        page = 1,
        limit = 10
    } = req.query;

    const filter = {
        archived: false
    };

    // Filter by action
    if (action) {
        filter.action = action;
    }

    // Filter by resource
    if (resource) {
        filter.resource = resource;
    }

    // Filter by user
    if (user) {
        filter.user = user;
    }

    // Filter by date range
    if (start_date || end_date) {
        filter.created_at = {};

        if (start_date) {
            filter.created_at.$gte = new Date(start_date);
        }

        if (end_date) {
            const endDate = new Date(end_date);
            endDate.setUTCHours(23, 59, 59, 999);

            filter.created_at.$lte = endDate;
        }
    }

    // Pagination
    const currentPage = parseInt(page, 10);
    const currentLimit = parseInt(limit, 10);
    const skip = (currentPage - 1) * currentLimit;

    // Query Activity Logs
    const [activityLogs, totalItems] = await Promise.all([
        ActivityLog.find(filter)
            .populate('user', 'name email role')
            .sort(sort)
            .skip(skip)
            .limit(currentLimit),

        ActivityLog.countDocuments(filter)
    ]);

    res.status(200).json({
        status: 'success',
        results: activityLogs.length,
        pagination: {
            currentPage,
            totalPages: Math.ceil(totalItems / currentLimit),
            totalItems,
            limit: currentLimit
        },
        data: {
            activityLogs
        }
    });
});