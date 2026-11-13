const Item = require('../model/Item');
const Loan = require('../model/Loan');
const AppError = require('../util/AppError');

exports.createLoan = async (loanData) => {
    const {
        userId,
        itemId,
        quantity,
        due_date,
        notes
    } = loanData;

    // Validate item ID
    if (!itemId || !itemId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID barang tidak valid', 400);
    }

    // Validate quantity
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new AppError('Jumlah peminjaman minimal 1 dan harus berupa bilangan bulat', 400);
    }

    // Validate due date
    const dueDate = new Date(due_date);

    if (!due_date || Number.isNaN(dueDate.getTime())) {
        throw new AppError('Tanggal pengembalian tidak valid', 400);
    }

    if (dueDate <= new Date()) {
        throw new AppError('Tanggal pengembalian harus di masa depan', 400);
    }

    // Find item and populate category
    const item = await Item.findOne({
        _id: itemId,
        archived: false
    }).populate({
        path: 'category',
        select: 'name archived'
    });

    if (!item) {
        throw new AppError('Barang tidak ditemukan atau sudah diarsipkan', 404);
    }

    // Validate category
    if (!item.category || item.category.archived) {
        throw new AppError('Kategori barang tidak ditemukan atau sudah diarsipkan', 400);
    }

    // Validate stock availability
    if (item.quantity <= 0) {
        throw new AppError('Stok barang sedang habis', 400);
    }

    if (quantity > item.quantity) {
        throw new AppError(
            `Stok tidak mencukupi. Stok tersedia: ${item.quantity}`,
            400
        );
    }

    // Create loan with pending status
    const loan = await Loan.create({
        user: userId,
        item: item._id,
        item_name: item.name,
        category_name: item.category.name,
        quantity,
        due_date: dueDate,
        notes: notes || '',
        status: 'pending',
        created_by: userId,
        updated_by: userId
    });

    return loan;
};

// Get All Loans (Admin)
exports.getAllLoans = async () => {
    const loans = await Loan.find({
        archived: false
    })
        .populate('user', 'name email')
        .populate('item', 'name quantity condition location')
        .sort({ created_at: -1 });

    return loans;
};

// Get Loan By ID (Admin)
exports.getLoanById = async (loanId) => {
    // Validate Loan ID
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID peminjaman tidak valid', 400);
    }

    const loan = await Loan.findOne({
        _id: loanId,
        archived: false
    })
        .populate('user', 'name email')
        .populate('item', 'name quantity condition location');

    if (!loan) {
        throw new AppError('Data peminjaman tidak ditemukan', 404);
    }

    return loan;
};

// Get My Loans (User)
exports.getMyLoans = async (userId) => {
    const loans = await Loan.find({
        user: userId,
        archived: false
    })
        .populate('user', 'name email')
        .populate('item', 'name quantity condition location')
        .sort({ created_at: -1 });

    return loans;
};

// Get My Loan By ID (User)
exports.getMyLoanById = async (loanId, userId) => {
    // Validate Loan ID
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID peminjaman tidak valid', 400);
    }

    // Find loan belonging to the authenticated user
    const loan = await Loan.findOne({
        _id: loanId,
        user: userId,
        archived: false
    })
        .populate('user', 'name email')
        .populate('item', 'name quantity condition location');

    if (!loan) {
        throw new AppError('Data peminjaman tidak ditemukan', 404);
    }

    return loan;
};

// Approve Loan (Admin)
exports.approveLoan = async (loanId, adminId) => {
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID peminjaman tidak valid', 400);
    }

    // Pastikan pengajuan tersedia dan masih pending
    const loan = await Loan.findOneAndUpdate(
        {
            _id: loanId,
            archived: false,
            status: 'pending'
        },
        {
            $set: {
                status: 'approved',
                approved_by: adminId,
                approved_at: new Date(),
                updated_by: adminId
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!loan) {
        const existingLoan = await Loan.findOne({
            _id: loanId,
            archived: false
        });

        if (!existingLoan) {
            throw new AppError('Data peminjaman tidak ditemukan', 404);
        }

        throw new AppError(
            `Pengajuan tidak dapat diproses karena status saat ini ${existingLoan.status}`,
            400
        );
    }

    try {
        // Periksa dan kurangi stok secara atomik
        const item = await Item.findOneAndUpdate(
            {
                _id: loan.item,
                archived: false,
                quantity: { $gte: loan.quantity }
            },
            {
                $inc: {
                    quantity: -loan.quantity
                },
                $set: {
                    updated_by: adminId
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!item) {
            const existingItem = await Item.findOne({
                _id: loan.item,
                archived: false
            });

            if (!existingItem) {
                throw new AppError(
                    'Barang tidak ditemukan atau sudah diarsipkan',
                    404
                );
            }

            if (existingItem.quantity <= 0) {
                throw new AppError('Stok barang sedang habis', 400);
            }

            throw new AppError(
                `Stok tidak mencukupi. Stok tersedia: ${existingItem.quantity}`,
                400
            );
        }

        return loan;

    } catch (error) {
        // Kembalikan status pengajuan jika pengurangan stok gagal
        await Loan.updateOne(
            {
                _id: loan._id,
                status: 'approved'
            },
            {
                $set: {
                    status: 'pending',
                    approved_by: null,
                    approved_at: null,
                    updated_by: adminId
                }
            }
        );

        throw error;
    }
};

// Reject Loan (Admin)
exports.rejectLoan = async (loanId, adminId) => {
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID peminjaman tidak valid', 400);
    }

    const loan = await Loan.findOneAndUpdate(
        {
            _id: loanId,
            archived: false,
            status: 'pending'
        },
        {
            $set: {
                status: 'rejected',
                updated_by: adminId
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!loan) {
        const existingLoan = await Loan.findOne({
            _id: loanId,
            archived: false
        });

        if (!existingLoan) {
            throw new AppError('Data peminjaman tidak ditemukan', 404);
        }

        throw new AppError(
            `Pengajuan tidak dapat diproses karena status saat ini ${existingLoan.status}`,
            400
        );
    }

    return loan;
};


 // Request Loan Return (User)
exports.requestLoanReturn = async (loanId, userId, returnNotes = '') => {
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID peminjaman tidak valid', 400);
    }

    const loan = await Loan.findOneAndUpdate(
        {
            _id: loanId,
            user: userId,
            archived: false,
            status: { $in: ['approved', 'borrowed'] },
            $or: [
                { return_status: 'not_requested' },
                { return_status: 'rejected' },
                { return_status: null },
                { return_status: { $exists: false } }
            ]
        },
        {
            $set: {
                return_status: 'pending',
                return_requested_at: new Date(),
                return_notes: returnNotes,
                updated_by: userId
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!loan) {
        throw new AppError(
            'Peminjaman tidak ditemukan atau tidak dapat diajukan untuk pengembalian',
            400
        );
    }

    return loan;
};

// Approve Loan Return (Admin)
exports.approveLoanReturn = async (loanId, adminId) => {
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID peminjaman tidak valid', 400);
    }

    const loan = await Loan.findOneAndUpdate(
        {
            _id: loanId,
            archived: false,
            status: { $in: ['approved', 'borrowed'] },
            return_status: 'pending'
        },
        {
            $set: {
                status: 'returned',
                return_status: 'approved',
                return_verified_by: adminId,
                return_verified_at: new Date(),
                updated_by: adminId
            }
        },
        {
            new: false,
            runValidators: true
        }
    );

    if (!loan) {
        throw new AppError(
            'Pengajuan pengembalian tidak ditemukan atau sudah diproses',
            400
        );
    }

    try {
        const item = await Item.findOneAndUpdate(
            {
                _id: loan.item,
                archived: false
            },
            {
                $inc: { quantity: loan.quantity },
                $set: { updated_by: adminId }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!item) {
            throw new AppError(
                'Barang tidak ditemukan atau sudah diarsipkan',
                404
            );
        }

        const updatedLoan = await Loan.findById(loan._id)
            .populate('user', 'name email')
            .populate('item', 'name quantity condition location');

        return {
            loan: updatedLoan,
            item
        };
    } catch (error) {
        // Rollback status jika pengembalian stok gagal.
        await Loan.findOneAndUpdate(
            {
                _id: loan._id,
                status: 'returned',
                return_status: 'approved',
                return_verified_by: adminId
            },
            {
                $set: {
                    status: loan.status,
                    return_status: 'pending',
                    return_verified_by: null,
                    return_verified_at: null,
                    updated_by: adminId
                }
            }
        );

        throw error;
    }
};

// Reject Loan Return (Admin)
exports.rejectLoanReturn = async (loanId, adminId, reason = '') => {
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID peminjaman tidak valid', 400);
    }

    const loan = await Loan.findOneAndUpdate(
        {
            _id: loanId,
            archived: false,
            status: { $in: ['approved', 'borrowed'] },
            return_status: 'pending'
        },
        {
            $set: {
                return_status: 'rejected',
                return_verified_by: adminId,
                return_verified_at: new Date(),
                return_notes: reason,
                updated_by: adminId
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!loan) {
        throw new AppError(
            'Pengajuan pengembalian tidak ditemukan atau sudah diproses',
            400
        );
    }

    return loan;
};


 // Get My Returns (User)
exports.getMyReturns = async (userId) => {
    const loans = await Loan.find({
        user: userId,
        archived: false,
        return_status: {
            $in: ['pending', 'approved', 'rejected']
        }
    })
        .populate('user', 'name email')
        .populate('item', 'name quantity condition location')
        .sort({ return_requested_at: -1 });

    return loans;
};

// Get My Return By ID (User)
exports.getMyReturnById = async (loanId, userId) => {
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID pengembalian tidak valid', 400);
    }

    const loan = await Loan.findOne({
        _id: loanId,
        user: userId,
        archived: false,
        return_status: {
            $in: ['pending', 'approved', 'rejected']
        }
    })
        .populate('user', 'name email')
        .populate('item', 'name quantity condition location');

    if (!loan) {
        throw new AppError('Data pengembalian tidak ditemukan', 404);
    }

    return loan;
};

// Get All Returns (Admin)
exports.getAllReturns = async () => {
    const loans = await Loan.find({
        archived: false,
        return_status: {
            $in: ['pending', 'approved', 'rejected']
        }
    })
        .populate('user', 'name email')
        .populate('item', 'name quantity condition location')
        .sort({ return_requested_at: -1 });

    return loans;
};

// Get Return By ID (Admin)
exports.getReturnById = async (loanId) => {
    if (!loanId || !loanId.match(/^[0-9a-fA-F]{24}$/)) {
        throw new AppError('ID pengembalian tidak valid', 400);
    }

    const loan = await Loan.findOne({
        _id: loanId,
        archived: false,
        return_status: {
            $in: ['pending', 'approved', 'rejected']
        }
    })
        .populate('user', 'name email')
        .populate('item', 'name quantity condition location');

    if (!loan) {
        throw new AppError('Data pengembalian tidak ditemukan', 404);
    }

    return loan;
};
