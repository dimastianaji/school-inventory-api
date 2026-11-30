const express = require('express');
const authController = require('../controller/authController');
const { protect, restrictTo } = require('../middleware/auth');

const {
    validateRegister,
    validateLogin,
    validateRequest
} = require('../validator/authValidator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: Registrasi, login, dan autentikasi pengguna
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Registrasi pengguna baru
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 100
 *                 example: Pengguna Sekolah
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: password123
 *     responses:
 *       201:
 *         description: Pengguna berhasil didaftarkan
 *       400:
 *         description: Validasi input gagal
 *       409:
 *         description: Email sudah terdaftar
 */
router.post(
    '/register',
    validateRegister,
    validateRequest,
    authController.register
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login pengguna
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login berhasil dan JWT diberikan
 *       400:
 *         description: Validasi input gagal
 *       401:
 *         description: Email atau password salah
 */
router.post(
    '/login',
    validateLogin,
    validateRequest,
    authController.login
);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Mendapatkan informasi pengguna yang sedang login
 *     tags: [Authentication]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Informasi pengguna berhasil diperoleh
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 */
router.get('/me', protect, authController.me);

/**
 * @swagger
 * /auth/admin-test:
 *   get:
 *     summary: Menguji akses khusus admin
 *     tags: [Authentication]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Akses admin berhasil
 *         content:
 *           application/json:
 *             example:
 *               status: success
 *               message: Akses admin berhasil
 *               data:
 *                 user: Administrator
 *                 role: admin
 *       401:
 *         description: Token tidak tersedia atau tidak valid
 *       403:
 *         description: Pengguna tidak memiliki hak akses admin
 */
router.get(
    '/admin-test',
    protect,
    restrictTo('admin'),
    (req, res) => {
        res.status(200).json({
            status: 'success',
            message: 'Akses admin berhasil',
            data: {
                user: req.user.name,
                role: req.user.role
            }
        });
    }
);

module.exports = router;