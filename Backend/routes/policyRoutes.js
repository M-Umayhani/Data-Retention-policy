const express = require('express');
const { createPolicy, getPolicies, updatePolicy } = require('../controllers/policyController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const { ROLES } = require('../models/constants');

const router = express.Router();

router.get('/', protect, getPolicies);
router.post('/', protect, allowRoles(ROLES.ADMIN), createPolicy);
router.put('/:id', protect, allowRoles(ROLES.ADMIN), updatePolicy);

module.exports = router;