const Record = require('../models/Record');
const { RECORD_STATUS } = require('../models/constants');

const CHECK_EVERY_MS = 60 * 1000; // 1 minute

// Marks every expired ACTIVE record as ARCHIVED
const archiveExpiredRecords = async () => {
    const now = new Date(); // server time

    const result = await Record.updateMany(
        { status: RECORD_STATUS.ACTIVE, expiresAt: { $lte: now } },
        { status: RECORD_STATUS.ARCHIVED, archivedAt: now }
    );

    if (result.modifiedCount > 0) {
        console.log(`Archived ${result.modifiedCount} record(s)`);
    }
};

const startArchiveJob = () => {
    const run = () => archiveExpiredRecords().catch((err) => console.error('Archive job failed:', err.message));

    run(); // once when the server starts
    setInterval(run, CHECK_EVERY_MS);
};

module.exports = { archiveExpiredRecords, startArchiveJob };