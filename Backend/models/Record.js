const mongoose = require('mongoose');
const { Schema } = mongoose;
const { RECORD_STATUS } = require('./constants');

const recordSchema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        content: { type: String, required: true },
        category: { type: String, required: true, trim: true, uppercase: true },
        policyId: { type: Schema.Types.ObjectId, ref: 'RetentionPolicy', required: true, immutable: true },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
        status: { type: String, enum: Object.values(RECORD_STATUS), default: RECORD_STATUS.ACTIVE },
        retentionDays: { type: Number, required: true, immutable: true },
        expiresAt: { type: Date, required: true, immutable: true },
        archivedAt: { type: Date, default: null }
    },
    { timestamps: true }
);

// Used by the archive job to find expired records quickly
recordSchema.index({ status: 1, expiresAt: 1 });

module.exports = mongoose.model('Record', recordSchema);
