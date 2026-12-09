const mongoose = require('mongoose');
const Record = require('../models/Record');
const RetentionPolicy = require('../models/RetentionPolicy');
const { RECORD_STATUS } = require('../models/constants');
const { archiveExpiredRecords } = require('./archiveService');

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const fail = (status, message) => Object.assign(new Error(message), { status });
const isText = (value) => typeof value === 'string' && value.trim() !== '';

const createRecord = async ({ title, content, category }, userId) => {
    if (![title, content, category].every(isText)) {
        throw fail(400, 'title, content and category are required');
    }

    const policy = await RetentionPolicy.findOne({ category: category.trim().toUpperCase() });
    if (!policy) {
        throw fail(400, 'No retention policy for this category');
    }

    // Server time only: dates sent by the client are ignored
    const expiresAt = new Date(Date.now() + policy.retentionDays * DAY_IN_MS);

    return Record.create({
        title,
        content,
        category: policy.category,
        policyId: policy._id,
        retentionDays: policy.retentionDays,
        expiresAt,
        createdBy: userId
    });
};

const getMyRecords = async (userId, status) => {
    await archiveExpiredRecords(); // never show an expired record as ACTIVE
    const filter = { createdBy: userId };
    if (status) {
        if (!Object.values(RECORD_STATUS).includes(status)) {
            throw fail(400, 'status must be ACTIVE or ARCHIVED');
        }
        filter.status = status;
    }
    return Record.find(filter).sort({ createdAt: -1 });
};

const updateRecord = async (id, { title, content }, userId) => {
    if (!mongoose.isValidObjectId(id)) {
        throw fail(400, 'Invalid record id');
    }

    const changes = {};
    if (isText(title)) changes.title = title.trim();
    if (isText(content)) changes.content = content;
    if (Object.keys(changes).length === 0) {
        throw fail(400, 'Send a title or content to update');
    }

    const mine = { _id: id, createdBy: userId };

    // Updates only if the record is still ACTIVE and not expired
    const record = await Record.findOneAndUpdate(
        { ...mine, status: RECORD_STATUS.ACTIVE, expiresAt: { $gt: new Date() } },
        changes,
        { returnDocument: 'after' }
    );
    if (record) {
        return record;
    }

    if (await Record.findOne(mine)) {
        throw fail(409, 'Record is archived or expired and cannot be edited');
    }
    throw fail(404, 'Record not found');
};

module.exports = { createRecord, getMyRecords, updateRecord };