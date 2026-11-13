const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Pengguna wajib diisi']
        },

        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Item',
            required: [true, 'Barang wajib diisi']
        },

        // Snapshot data barang saat peminjaman
        item_name: {
            type: String,
            required: [true, 'Nama barang wajib diisi']
        },

        category_name: {
            type: String,
            required: [true, 'Nama kategori wajib diisi']
        },

        quantity: {
            type: Number,
            required: [true, 'Jumlah peminjaman wajib diisi'],
            min: [1, 'Jumlah peminjaman minimal 1']
        },

        loan_date: {
            type: Date,
            required: [true, 'Tanggal peminjaman wajib diisi'],
            default: Date.now
        },

        due_date: {
            type: Date,
            required: [true, 'Tanggal pengembalian wajib diisi']
        },

        status: {
            type: String,
            enum: [
                'pending',
                'approved',
                'rejected',
                'borrowed',
                'returned',
                'overdue'
            ],
            default: 'pending'
        },

        notes: {
            type: String,
            trim: true,
            default: ''
        },

        approved_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        approved_at: {
            type: Date,
            default: null
        },

        // Return Information
        return_status: {
            type: String,
            enum: [
                'not_requested',
                'pending',
                'approved',
                'rejected'
            ],
            default: 'not_requested'
        },

        return_requested_at: {
            type: Date,
            default: null
        },

        return_verified_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        return_verified_at: {
            type: Date,
            default: null
        },

        return_notes: {
            type: String,
            trim: true,
            default: ''
        },

        // Audit fields
        created_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        updated_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        archived: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: {
            createdAt: 'created_at',
            updatedAt: 'updated_at'
        }
    }
);

const Loan = mongoose.model('Loan', loanSchema);

module.exports = Loan;
