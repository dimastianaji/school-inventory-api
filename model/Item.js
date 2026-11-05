const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Nama barang wajib diisi'],
            trim: true,
            maxlength: [150, 'Nama barang maksimal 150 karakter']
        },

        description: {
            type: String,
            trim: true,
            default: ''
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Kategori barang wajib diisi']
        },

        quantity: {
            type: Number,
            required: [true, 'Jumlah stok wajib diisi'],
            min: [0, 'Jumlah stok tidak boleh negatif'],
            default: 0
        },

        condition: {
            type: String,
            enum: ['good', 'damaged', 'under_maintenance'],
            default: 'good'
        },

        location: {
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

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;
