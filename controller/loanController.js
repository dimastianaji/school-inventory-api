const loanService = require('../service/loanService');
const AppError = require('../util/AppError');
const catchAsync = require('../util/catchAsync');
const createActivityLog = require('../service/activityLogService');

// Create Loan
exports.createLoan = catchAsync(async (req, res, next) => {
    const { item, quantity, due_date, notes } = req.body;

    if (!item || quantity === undefined || !due_date) {
        return next(
            new AppError(
                'Barang, jumlah peminjaman, dan tanggal pengembalian wajib diisi',
                400
            )
        );
    }

    const loan = await loanService.createLoan({
        userId: req.user._id,
        itemId: item,
        quantity: quantity,
        due_date,
        notes
    });

    // Catat aktivitas pengajuan peminjaman
    await createActivityLog({
        user: req.user._id,
        action: 'create',
        resource: 'Loan',
        resource_id: loan._id,
        description: `User mengajukan peminjaman ${loan.item_name} sebanyak ${loan.quantity} unit`,
        ip_address: req.ip
    });

    res.status(201).json({
        status: 'success',
        message: 'Pengajuan peminjaman berhasil',
        data: {
            loan
        }
    });
});
