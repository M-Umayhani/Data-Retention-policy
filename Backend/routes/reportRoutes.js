const express = require('express');
const { summary, active, archived, expiring } = require('../controllers/reportController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const { ROLES } = require('../models/constants');

const router = express.Router();

router.use(protect, allowRoles(ROLES.ADMIN));

router.get('/summary', summary);
router.get('/active', active);
router.get('/archived', archived);
router.get('/expiring', expiring);

module.exports = router;