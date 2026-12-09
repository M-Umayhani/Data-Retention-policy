const express = require('express');
const { createRecord, getMyRecords, updateRecord } = require('../controllers/recordController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const { ROLES } = require('../models/constants');

const router = express.Router();

router.use(protect, allowRoles(ROLES.USER));

router.post('/', createRecord);
router.get('/', getMyRecords);
router.put('/:id', updateRecord);

module.exports = router;