const express = require('express');

const itemController = require('../controller/itemController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateCreateItem,
    validateUpdateItem,
    validateItemId,
    validateItemQuery,
    validateRequest
} = require('../validator/itemValidator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Items
 *   description: Pengelolaan data barang inventaris
 */

/**
 * @swagger
 * /items:
 *   get:
 *     summary: Mendapatkan daftar barang
 *     tags: [Items]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter berdasarkan MongoDB ObjectId kategori
 *       - in: query
 *         name: condition
 *         schema:
 *           type: string
 *           enum: [good, damaged, under_maintenance]
 *         description: Filter berdasarkan kondisi barang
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
 *           pattern: '^-?(name|created_at|updated_at|quantity|condition)$'
 *         description: 'Field pengurutan. Gunakan tanda minus (-) untuk descending.'
 *         example: -created_at
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           maxLength: 100
 *         description: Pencarian berdasarkan kata kunci
 *     responses:
 *       200:
 *         description: Daftar barang berhasil diperoleh
 *       400:
 *         description: Parameter query tidak valid
 */
router.get(
    '/',
    validateItemQuery,
    validateRequest,
    itemController.getAllItems
);

/**
 * @swagger
 * /items/{id}:
 *   get:
 *     summary: Mendapatkan detail barang
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId barang
 *     responses:
 *       200:
 *         description: Detail barang berhasil diperoleh
 *       400:
 *         description: ID barang tidak valid
 *       404:
 *         description: Barang tidak ditemukan
 */
router.get(
    '/:id',
    validateItemId,
    validateRequest,
    itemController.getItem
);

/**
 * @swagger
 * /items:
 *   post:
 *     summary: Menambahkan barang baru
 *     tags: [Items]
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
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 150
 *                 example: Laptop Lenovo ThinkPad
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *                 example: Laptop untuk kegiatan pembelajaran
 *               category:
 *                 type: string
 *                 example: 65a123456789abcdef123456
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *                 example: 10
 *               condition:
 *                 type: string
 *                 enum: [good, damaged, under_maintenance]
 *                 example: good
 *               location:
 *                 type: string
 *                 maxLength: 200
 *                 example: Laboratorium Komputer
 *     responses:
 *       201:
 *         description: Barang berhasil ditambahkan
 *       400:
 *         description: Validasi input gagal
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat menambahkan barang
 */
router.post(
    '/',
    protect,
    restrictTo('admin'),
    validateCreateItem,
    validateRequest,
    itemController.createItem
);

/**
 * @swagger
 * /items/{id}:
 *   put:
 *     summary: Memperbarui data barang
 *     tags: [Items]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId barang
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 150
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *               category:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *               condition:
 *                 type: string
 *                 enum: [good, damaged, under_maintenance]
 *               location:
 *                 type: string
 *                 maxLength: 200
 *           example:
 *             name: Laptop Lenovo ThinkPad
 *             quantity: 12
 *             condition: good
 *             location: Laboratorium Komputer
 *     responses:
 *       200:
 *         description: Data barang berhasil diperbarui
 *       400:
 *         description: ID atau input tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat memperbarui barang
 *       404:
 *         description: Barang tidak ditemukan
 */
router.put(
    '/:id',
    protect,
    restrictTo('admin'),
    validateItemId,
    validateUpdateItem,
    validateRequest,
    itemController.updateItem
);

/**
 * @swagger
 * /items/{id}:
 *   delete:
 *     summary: Menghapus atau mengarsipkan barang
 *     tags: [Items]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId barang
 *     responses:
 *       200:
 *         description: Barang berhasil dihapus atau diarsipkan
 *       400:
 *         description: ID barang tidak valid
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Hanya admin yang dapat menghapus barang
 *       404:
 *         description: Barang tidak ditemukan
 */
router.delete(
    '/:id',
    protect,
    restrictTo('admin'),
    validateItemId,
    validateRequest,
    itemController.deleteItem
);

module.exports = router;