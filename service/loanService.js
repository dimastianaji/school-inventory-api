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
