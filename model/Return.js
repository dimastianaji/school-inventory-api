const mongoose = require('mongoose');

const returnSchema = new mongoose.Schema(
    {
        loan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Loan',
            required: [true, 'Data peminjaman wajib diisi']
        },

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

        quantity: {
            type: Number,
            required: [true, 'Jumlah pengembalian wajib diisi'],
            min: [1, 'Jumlah pengembalian minimal 1']
        },

        return_date: {
            type: Date,
            default: Date.now
        },

        condition: {
            type: String,
            enum: ['good', 'damaged'],
            required: [true, 'Kondisi barang wajib diisi']
        },

        notes: {
            type: String,
            trim: true,
            default: ''
        },

        verification_status: {
            type: String,
            enum: ['pending', 'verified', 'rejected'],
            default: 'pending'
        },

        verified_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        verified_at: {
            type: Date,
            default: null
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

const Return = mongoose.model('Return', returnSchema);

module.exports = Return;
