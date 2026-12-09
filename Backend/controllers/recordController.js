const recordService = require('../services/recordService');

// POST /api/records
const createRecord = async (req, res) => {
    const record = await recordService.createRecord(req.body || {}, req.user.id);
    res.status(201).json(record);
};

// GET /api/records  or  /api/records?status=ARCHIVED
const getMyRecords = async (req, res) => {
    res.json(await recordService.getMyRecords(req.user.id, req.query.status));
};

// PUT /api/records/:id
const updateRecord = async (req, res) => {
    res.json(await recordService.updateRecord(req.params.id, req.body || {}, req.user.id));
};

module.exports = { createRecord, getMyRecords, updateRecord };