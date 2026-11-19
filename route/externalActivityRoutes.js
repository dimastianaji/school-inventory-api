const express = require('express');
const router = express.Router();

const apiKeyAuth = require('../middleware/apiKeyAuth');
const externalActivityController = require('../controller/externalActivityController');

// Menerima aktivitas dari sistem eksternal
router.post(
    '/activity',
    apiKeyAuth,
    externalActivityController.receiveActivity
);

module.exports = router;