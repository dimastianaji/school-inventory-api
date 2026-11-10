const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        action: {
            type: String,
            required: [true, 'Jenis aktivitas wajib diisi'],
            enum: [
                'register',
                'login',
                'logout',
                'create',
                'update',
                'delete',
                'approve',
                'reject',
                'return',
                'verify'
            ]
        },

        resource: {
            type: String,
            required: [true, 'Jenis resource wajib diisi'],
            enum: [
                'User',
                'Category',
                'Item',
                'Loan',
                'Return'
            ]
        },

        resource_id: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        description: {
            type: String,
            required: [true, 'Deskripsi aktivitas wajib diisi'],
            trim: true
        },

        ip_address: {
            type: String,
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

// Indeks untuk mempermudah pencarian aktivitas
activityLogSchema.index({ user: 1, created_at: -1 });
activityLogSchema.index({ action: 1, created_at: -1 });

const ActivityLog = mongoose.model(
    'ActivityLog',
    activityLogSchema,
    'activity_logs'
);

module.exports = ActivityLog;
