const express = require('express');

const categoryController = require('../controller/categoryController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateCreateCategory,
    validateUpdateCategory,
    validateCategoryId,
    validateRequest
} = require('../validator/categoryValidator');

const router = express.Router();

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Mendapatkan seluruh kategori
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Daftar kategori berhasil diperoleh
 */
router.get('/', categoryController.getAllCategories);

/**
 * @swagger
 * /categories/{id}:
 *   get:
 *     summary: Mendapatkan detail kategori
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId kategori
 *     responses:
 *       200:
 *         description: Detail kategori berhasil diperoleh
 *       400:
 *         description: ID kategori tidak valid
 *       404:
 *         description: Kategori tidak ditemukan
 */
router.get(
    '/:id',
    validateCategoryId,
    validateRequest,
    categoryController.getCategory
);

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Membuat kategori baru
 *     tags: [Categories]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 100
 *                 example: Elektronik
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 example: Kategori barang elektronik sekolah
 *     responses:
 *       201:
 *         description: Kategori berhasil dibuat
 *       400:
 *         description: Validasi input gagal
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat membuat kategori
 */
router.post(
    '/',
    protect,
    restrictTo('admin'),
    validateCreateCategory,
    validateRequest,
    categoryController.createCategory
);

/**
 * @swagger
 * /categories/{id}:
 *   put:
 *     summary: Memperbarui kategori
 *     tags: [Categories]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId kategori
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 100
 *                 example: Peralatan Elektronik
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 example: Peralatan elektronik untuk kegiatan belajar
 *     responses:
 *       200:
 *         description: Kategori berhasil diperbarui
 *       400:
 *         description: ID atau input tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat memperbarui kategori
 *       404:
 *         description: Kategori tidak ditemukan
 */
router.put(
    '/:id',
    protect,
    restrictTo('admin'),
    validateCategoryId,
    validateUpdateCategory,
    validateRequest,
    categoryController.updateCategory
);

/**
 * @swagger
 * /categories/{id}:
 *   delete:
 *     summary: Menghapus atau mengarsipkan kategori
 *     tags: [Categories]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId kategori
 *     responses:
 *       200:
 *         description: Kategori berhasil dihapus atau diarsipkan
 *       400:
 *         description: ID kategori tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat menghapus kategori
 *       404:
 *         description: Kategori tidak ditemukan
 */
router.delete(
    '/:id',
    protect,
    restrictTo('admin'),
    validateCategoryId,
    validateRequest,
    categoryController.deleteCategory
);

module.exports = router;