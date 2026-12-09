const reportService = require('../services/reportService');

// GET /api/reports/summary
const summary = async (req, res) => res.json(await reportService.getSummary());

// GET /api/reports/active
const active = async (req, res) => res.json(await reportService.getActiveRecords());

// GET /api/reports/archived
const archived = async (req, res) => res.json(await reportService.getArchivedRecords());

// GET /api/reports/expiring?days=3
const expiring = async (req, res) => res.json(await reportService.getExpiringRecords(req.query.days));

module.exports = { summary, active, archived, expiring };