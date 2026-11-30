const express = require('express');
const router = express.Router();

const apiKeyAuth = require('../middleware/apiKeyAuth');
const externalActivityController = require('../controller/externalActivityController');

/**
 * @swagger
 * tags:
 *   name: External API
 *   description: Integrasi aktivitas dari sistem eksternal
 */

/**
 * @swagger
 * /external/activity:
 *   post:
 *     summary: Menerima aktivitas dari sistem eksternal
 *     tags: [External API]
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Data aktivitas yang dikirim oleh sistem eksternal
 *           example:
 *             action: create
 *             resource: Item
 *             description: Penambahan barang dari sistem eksternal
 *     responses:
 *       201:
 *         description: Aktivitas berhasil diterima
 *       400:
 *         description: Data aktivitas tidak valid
 *       401:
 *         description: API Key tidak tersedia atau tidak valid
 */
router.post(
    '/activity',
    apiKeyAuth,
    externalActivityController.receiveActivity
);

module.exports = router;