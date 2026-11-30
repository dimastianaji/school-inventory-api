const express = require('express');

const activityLogController = require('../controller/activityLogController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateActivityLogQuery,
    validateRequest
} = require('../validator/activityLogValidator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Activity Logs
 *   description: Pencatatan dan pemantauan aktivitas sistem
 */

/**
 * @swagger
 * /activity-logs:
 *   get:
 *     summary: Mendapatkan daftar log aktivitas
 *     tags: [Activity Logs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *           enum: [register, login, logout, create, update, delete, approve, reject, return, verify]
 *         description: Filter berdasarkan jenis aktivitas
 *       - in: query
 *         name: resource
 *         schema:
 *           type: string
 *           enum: [User, Category, Item, Loan, Return]
 *         description: Filter berdasarkan jenis resource
 *       - in: query
 *         name: user
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId pengguna
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Batas awal tanggal dalam format ISO 8601
 *         example: '2026-11-01T00:00:00.000Z'
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Batas akhir tanggal, tidak boleh sebelum start_date
 *         example: '2026-11-30T23:59:59.000Z'
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           pattern: '^-?(created_at|action|resource)$'
 *         description: 'Field pengurutan. Gunakan tanda minus (-) untuk descending.'
 *         example: -created_at
 *     responses:
 *       200:
 *         description: Daftar log aktivitas berhasil diperoleh
 *       400:
 *         description: Parameter filter tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat melihat log aktivitas
 */
router.get(
    '/',
    protect,
    restrictTo('admin'),
    validateActivityLogQuery,
    validateRequest,
    activityLogController.getAllActivityLogs
);

module.exports = router;