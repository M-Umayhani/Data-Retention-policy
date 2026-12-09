const mongoose = require('mongoose');
const RetentionPolicy = require('../models/RetentionPolicy');

const fail = (status, message) => Object.assign(new Error(message), { status });

const checkDays = (days) => {
    if (!Number.isInteger(days) || days < 1 || days > 3650) {
        throw fail(400, 'retentionDays must be a whole number from 1 to 3650');
    }
};

const createPolicy = async ({ category, retentionDays }, adminId) => {
    if (typeof category !== 'string' || !category.trim()) {
        throw fail(400, 'category is required');
    }
    checkDays(retentionDays);

    const name = category.trim().toUpperCase();
    if (await RetentionPolicy.findOne({ category: name })) {
        throw fail(409, 'Policy for this category already exists');
    }

    return RetentionPolicy.create({ category: name, retentionDays, createdBy: adminId });
};

const getPolicies = () => RetentionPolicy.find().sort({ category: 1 });

// Affects new records only: old records keep their own expiresAt
const updatePolicy = async (id, { retentionDays }) => {
    if (!mongoose.isValidObjectId(id)) {
        throw fail(400, 'Invalid policy id');
    }
    checkDays(retentionDays);

    const policy = await RetentionPolicy.findByIdAndUpdate(id, { retentionDays }, { returnDocument: 'after' });
    if (!policy) {
        throw fail(404, 'Policy not found');
    }
    return policy;
};

module.exports = { createPolicy, getPolicies, updatePolicy };