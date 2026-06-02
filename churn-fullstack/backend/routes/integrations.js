const express = require('express');
const router = express.Router();
const integrationController = require('../controllers/integrationController');

// Define the 3 new integration endpoints
router.post('/stripe', integrationController.connectStripe);
router.post('/snowflake', integrationController.connectSnowflake);
router.post('/rds', integrationController.connectRDS);

module.exports = router;
