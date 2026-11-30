const express = require('express');

const loanController = require('../controller/loanController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateLoanId,
    validateCreateLoan,
    validateRequestReturn,
    validateRejectReturn,
    validateRequest
} = require('../validator/loanValidator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Loans
 *     description: Pengelolaan peminjaman barang
 *   - name: Returns
 *     description: Pengelolaan pengembalian barang
 */

/**
 * @swagger
 * /loans:
 *   post:
 *     summary: Mengajukan peminjaman barang
 *     tags: [Loans]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - item
 *               - quantity
 *               - due_date
 *             properties:
 *               item:
 *                 type: string
 *                 description: MongoDB ObjectId barang
 *                 example: 65a123456789abcdef123456
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 2
 *               due_date:
 *                 type: string
 *                 format: date-time
 *                 example: '2026-12-10T10:00:00.000Z'
 *               notes:
 *                 type: string
 *                 maxLength: 500
 *                 example: Digunakan untuk kegiatan pembelajaran
 *     responses:
 *       201:
 *         description: Pengajuan peminjaman berhasil dibuat
 *       400:
 *         description: Data peminjaman tidak valid atau stok tidak mencukupi
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 */
router.post(
    '/',
    protect,
    validateCreateLoan,
    validateRequest,
    loanController.createLoan
);

/**
 * @swagger
 * /loans/my:
 *   get:
 *     summary: Mendapatkan daftar peminjaman milik pengguna
 *     tags: [Loans]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar peminjaman pengguna berhasil diperoleh
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 */
router.get(
    '/my',
    protect,
    loanController.getMyLoans
);

/**
 * @swagger
 * /loans/my/{id}:
 *   get:
 *     summary: Mendapatkan detail peminjaman milik pengguna
 *     tags: [Loans]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     responses:
 *       200:
 *         description: Detail peminjaman berhasil diperoleh
 *       400:
 *         description: ID peminjaman tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       404:
 *         description: Data peminjaman tidak ditemukan atau bukan milik pengguna
 */
router.get(
    '/my/:id',
    protect,
    validateLoanId,
    validateRequest,
    loanController.getMyLoanById
);

/**
 * @swagger
 * /loans:
 *   get:
 *     summary: Mendapatkan seluruh data peminjaman
 *     tags: [Loans]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Seluruh data peminjaman berhasil diperoleh
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat mengakses data ini
 */
router.get(
    '/',
    protect,
    restrictTo('admin'),
    loanController.getAllLoans
);

/**
 * @swagger
 * /loans/{id}:
 *   get:
 *     summary: Mendapatkan detail peminjaman
 *     tags: [Loans]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     responses:
 *       200:
 *         description: Detail peminjaman berhasil diperoleh
 *       400:
 *         description: ID peminjaman tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat mengakses data ini
 *       404:
 *         description: Data peminjaman tidak ditemukan
 */
router.get(
    '/:id',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.getLoanById
);

/**
 * @swagger
 * /loans/{id}/approve:
 *   patch:
 *     summary: Menyetujui pengajuan peminjaman
 *     tags: [Loans]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     responses:
 *       200:
 *         description: Pengajuan peminjaman berhasil disetujui
 *       400:
 *         description: Pengajuan tidak dapat disetujui atau stok tidak mencukupi
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat menyetujui peminjaman
 *       404:
 *         description: Data peminjaman tidak ditemukan
 */
router.patch(
    '/:id/approve',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.approveLoan
);

/**
 * @swagger
 * /loans/{id}/reject:
 *   patch:
 *     summary: Menolak pengajuan peminjaman
 *     tags: [Loans]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     responses:
 *       200:
 *         description: Pengajuan peminjaman berhasil ditolak
 *       400:
 *         description: Pengajuan tidak dapat ditolak
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat menolak peminjaman
 *       404:
 *         description: Data peminjaman tidak ditemukan
 */
router.patch(
    '/:id/reject',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.rejectLoan
);

/**
 * @swagger
 * /loans/my/{id}/return:
 *   patch:
 *     summary: Mengajukan pengembalian barang
 *     tags: [Returns]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notes:
 *                 type: string
 *                 maxLength: 500
 *                 example: Barang dikembalikan dalam kondisi baik
 *     responses:
 *       200:
 *         description: Pengajuan pengembalian berhasil dikirim
 *       400:
 *         description: Data pengembalian tidak valid atau status peminjaman tidak sesuai
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       404:
 *         description: Data peminjaman tidak ditemukan
 */
router.patch(
    '/my/:id/return',
    protect,
    validateLoanId,
    validateRequestReturn,
    validateRequest,
    loanController.requestLoanReturn
);

/**
 * @swagger
 * /loans/my/returns:
 *   get:
 *     summary: Mendapatkan daftar pengembalian milik pengguna
 *     tags: [Returns]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar pengembalian pengguna berhasil diperoleh
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 */
router.get(
    '/my/returns',
    protect,
    loanController.getMyReturns
);

/**
 * @swagger
 * /loans/my/returns/{id}:
 *   get:
 *     summary: Mendapatkan detail pengembalian milik pengguna
 *     tags: [Returns]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     responses:
 *       200:
 *         description: Detail pengembalian berhasil diperoleh
 *       400:
 *         description: ID tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       404:
 *         description: Data pengembalian tidak ditemukan atau bukan milik pengguna
 */
router.get(
    '/my/returns/:id',
    protect,
    validateLoanId,
    validateRequest,
    loanController.getMyReturnById
);

/**
 * @swagger
 * /loans/returns:
 *   get:
 *     summary: Mendapatkan seluruh data pengembalian
 *     tags: [Returns]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Seluruh data pengembalian berhasil diperoleh
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat mengakses data ini
 */
router.get(
    '/returns',
    protect,
    restrictTo('admin'),
    loanController.getAllReturns
);

/**
 * @swagger
 * /loans/returns/{id}:
 *   get:
 *     summary: Mendapatkan detail pengembalian
 *     tags: [Returns]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     responses:
 *       200:
 *         description: Detail pengembalian berhasil diperoleh
 *       400:
 *         description: ID tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat mengakses data ini
 *       404:
 *         description: Data pengembalian tidak ditemukan
 */
router.get(
    '/returns/:id',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.getReturnById
);

/**
 * @swagger
 * /loans/{id}/return/approve:
 *   patch:
 *     summary: Menyetujui pengembalian barang
 *     tags: [Returns]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     responses:
 *       200:
 *         description: Pengembalian berhasil disetujui dan stok barang diperbarui
 *       400:
 *         description: Pengembalian tidak dapat disetujui
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat menyetujui pengembalian
 *       404:
 *         description: Data pengembalian tidak ditemukan
 */
router.patch(
    '/:id/return/approve',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRequest,
    loanController.approveLoanReturn
);

/**
 * @swagger
 * /loans/{id}/return/reject:
 *   patch:
 *     summary: Menolak pengembalian barang
 *     tags: [Returns]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId peminjaman
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *                 example: Barang belum dikembalikan secara lengkap
 *     responses:
 *       200:
 *         description: Pengembalian berhasil ditolak
 *       400:
 *         description: Alasan atau status pengembalian tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat menolak pengembalian
 *       404:
 *         description: Data pengembalian tidak ditemukan
 */
router.patch(
    '/:id/return/reject',
    protect,
    restrictTo('admin'),
    validateLoanId,
    validateRejectReturn,
    validateRequest,
    loanController.rejectLoanReturn
);

module.exports = router;