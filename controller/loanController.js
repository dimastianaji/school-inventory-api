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


 // Request Loan Return (User)
exports.requestLoanReturn = catchAsync(async (req, res, next) => {
    const loan = await loanService.requestLoanReturn(
        req.params.id,
        req.user._id,
        req.body.notes || ''
    );

    await createActivityLog({
        user: req.user._id,
        action: 'update',
        resource: 'Loan',
        resource_id: loan._id,
        description: `User mengajukan pengembalian ${loan.item_name} sebanyak ${loan.quantity} unit`,
        ip_address: req.ip
    });

    res.status(200).json({
        status: 'success',
        message: 'Pengajuan pengembalian berhasil dibuat',
        data: { loan }
    });
});

// Approve Loan Return (Admin)
exports.approveLoanReturn = catchAsync(async (req, res, next) => {
    const result = await loanService.approveLoanReturn(
        req.params.id,
        req.user._id
    );

    await createActivityLog({
        user: req.user._id,
        action: 'update',
        resource: 'Loan',
        resource_id: result.loan._id,
        description: `Admin menyetujui pengembalian ${result.loan.item_name} sebanyak ${result.loan.quantity} unit`,
        ip_address: req.ip
    });

    res.status(200).json({
        status: 'success',
        message: 'Pengembalian berhasil disetujui dan stok barang telah dikembalikan',
        data: result
    });
});

// Reject Loan Return (Admin)
exports.rejectLoanReturn = catchAsync(async (req, res, next) => {
    const loan = await loanService.rejectLoanReturn(
        req.params.id,
        req.user._id,
        req.body.reason || ''
    );

    await createActivityLog({
        user: req.user._id,
        action: 'update',
        resource: 'Loan',
        resource_id: loan._id,
        description: `Admin menolak pengembalian ${loan.item_name} sebanyak ${loan.quantity} unit`,
        ip_address: req.ip
    });

    res.status(200).json({
        status: 'success',
        message: 'Pengajuan pengembalian berhasil ditolak',
        data: { loan }
    });
});


 // Get My Returns (User)
exports.getMyReturns = catchAsync(async (req, res, next) => {
    const loans = await loanService.getMyReturns(req.user._id);

    res.status(200).json({
        status: 'success',
        results: loans.length,
        data: {
            returns: loans
        }
    });
});

// Get My Return By ID (User)
exports.getMyReturnById = catchAsync(async (req, res, next) => {
    const loan = await loanService.getMyReturnById(
        req.params.id,
        req.user._id
    );

    res.status(200).json({
        status: 'success',
        data: {
            return: loan
        }
    });
});

// Get All Returns (Admin)
exports.getAllReturns = catchAsync(async (req, res, next) => {
    const loans = await loanService.getAllReturns();

    res.status(200).json({
        status: 'success',
        results: loans.length,
        data: {
            returns: loans
        }
    });
});

// Get Return By ID (Admin)
exports.getReturnById = catchAsync(async (req, res, next) => {
    const loan = await loanService.getReturnById(req.params.id);

    res.status(200).json({
        status: 'success',
        data: {
            return: loan
        }
    });
});
