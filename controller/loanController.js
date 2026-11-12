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

// Get All Loans (Admin)
exports.getAllLoans = catchAsync(async (req, res, next) => {
    const loans = await loanService.getAllLoans();

    res.status(200).json({
        status: 'success',
        results: loans.length,
        data: {
            loans
        }
    });
});

// Get Loan By ID (Admin)
exports.getLoanById = catchAsync(async (req, res, next) => {
    const loan = await loanService.getLoanById(req.params.id);

    res.status(200).json({
        status: 'success',
        data: {
            loan
        }
    });
});

// Get My Loans (User)
exports.getMyLoans = catchAsync(async (req, res, next) => {
    const loans = await loanService.getMyLoans(req.user._id);

    res.status(200).json({
        status: 'success',
        results: loans.length,
        data: {
            loans
        }
    });
});

// Get My Loan By ID (User)
exports.getMyLoanById = catchAsync(async (req, res, next) => {
    const loan = await loanService.getMyLoanById(
        req.params.id,
        req.user._id
    );

    res.status(200).json({
        status: 'success',
        data: {
            loan
        }
    });
});

// Approve Loan (Admin)
exports.approveLoan = catchAsync(async (req, res, next) => {
    const loan = await loanService.approveLoan(
        req.params.id,
        req.user._id
    );

    await createActivityLog({
        user: req.user._id,
        action: 'update',
        resource: 'Loan',
        resource_id: loan._id,
        description: `Admin menyetujui peminjaman ${loan.item_name} sebanyak ${loan.quantity} unit`,
        ip_address: req.ip
    });

    res.status(200).json({
        status: 'success',
        message: 'Pengajuan peminjaman berhasil disetujui',
        data: {
            loan
        }
    });
});

// Reject Loan (Admin)
exports.rejectLoan = catchAsync(async (req, res, next) => {
    const loan = await loanService.rejectLoan(
        req.params.id,
        req.user._id
    );

    await createActivityLog({
        user: req.user._id,
        action: 'update',
        resource: 'Loan',
        resource_id: loan._id,
        description: `Admin menolak pengajuan peminjaman ${loan.item_name} sebanyak ${loan.quantity} unit`,
        ip_address: req.ip
    });

    res.status(200).json({
        status: 'success',
        message: 'Pengajuan peminjaman berhasil ditolak',
        data: {
            loan
        }
    });
});