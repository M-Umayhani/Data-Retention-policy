const mongoose = require('mongoose');
const RetentionPolicy = require('../models/RetentionPolicy');

const isValidDays = (days) => Number.isInteger(days) && days >= 1 && days <= 3650;
const DAYS_MESSAGE = 'retentionDays must be a whole number from 1 to 3650';

// POST /api/policies (ADMIN)
const createPolicy = async (req, res) => {
    const { category, retentionDays } = req.body || {};

    if (typeof category !== 'string' || !category.trim()) {
        return res.status(400).json({ message: 'category is required' });
    }
    if (!isValidDays(retentionDays)) {
        return res.status(400).json({ message: DAYS_MESSAGE });
    }

    const name = category.trim().toUpperCase();
    if (await RetentionPolicy.findOne({ category: name })) {
        return res.status(409).json({ message: 'Policy for this category already exists' });
    }

    const policy = await RetentionPolicy.create({ category: name, retentionDays, createdBy: req.user.id });
    res.status(201).json(policy);
};

// GET /api/policies (USER and ADMIN)
const getPolicies = async (req, res) => {
    const policies = await RetentionPolicy.find().sort({ category: 1 });
    res.json(policies);
};

// PUT /api/policies/:id (ADMIN)
const updatePolicy = async (req, res) => {
    const { retentionDays } = req.body || {};

    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid policy id' });
    }
    if (!isValidDays(retentionDays)) {
        return res.status(400).json({ message: DAYS_MESSAGE });
    }

    // Affects new records only: old records keep their own expiresAt
    const policy = await RetentionPolicy.findByIdAndUpdate(
        req.params.id,
        { retentionDays },
        { returnDocument: 'after' }
    );
    if (!policy) {
        return res.status(404).json({ message: 'Policy not found' });
    }
    res.json(policy);
};

module.exports = { createPolicy, getPolicies, updatePolicy };