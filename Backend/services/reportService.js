const Record = require('../models/Record');
const { RECORD_STATUS } = require('../models/constants');
const { archiveExpiredRecords } = require('./archiveService');

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const fail = (status, message) => Object.assign(new Error(message), { status });

// Records of all users, with the owner's name and email
const list = async (filter, sort) => {
    await archiveExpiredRecords(); // never show an expired record as ACTIVE
    return Record.find(filter).sort(sort).populate('createdBy', 'name email');
};

const getActiveRecords = () =>
    list({ status: RECORD_STATUS.ACTIVE, expiresAt: { $gt: new Date() } }, { expiresAt: 1 });

const getArchivedRecords = () => list({ status: RECORD_STATUS.ARCHIVED }, { archivedAt: -1 });

// ACTIVE records that expire within the next N days (default 3)
const getExpiringRecords = (daysText = '3') => {
    const days = Number(daysText);
    if (!Number.isInteger(days) || days < 1 || days > 365) {
        throw fail(400, 'days must be a whole number from 1 to 365');
    }
    const now = new Date();
    return list(
        { status: RECORD_STATUS.ACTIVE, expiresAt: { $gt: now, $lte: new Date(now.getTime() + days * DAY_IN_MS) } },
        { expiresAt: 1 }
    );
};

// Counts for the dashboard
const getSummary = async () => {
    await archiveExpiredRecords();
    const now = new Date();
    const soon = new Date(now.getTime() + 3 * DAY_IN_MS);
    const [active, archived, expiringSoon] = await Promise.all([
        Record.countDocuments({ status: RECORD_STATUS.ACTIVE, expiresAt: { $gt: now } }),
        Record.countDocuments({ status: RECORD_STATUS.ARCHIVED }),
        Record.countDocuments({ status: RECORD_STATUS.ACTIVE, expiresAt: { $gt: now, $lte: soon } })
    ]);
    return { active, archived, expiringSoon };
};

module.exports = { getActiveRecords, getArchivedRecords, getExpiringRecords, getSummary };