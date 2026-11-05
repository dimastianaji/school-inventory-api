const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Nama kategori wajib diisi'],
            unique: true,
            trim: true,
            maxlength: [100, 'Nama kategori maksimal 100 karakter']
        },

        description: {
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

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
