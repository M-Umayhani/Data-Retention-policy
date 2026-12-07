const mongoose = require('mongoose');
const { Schema } = mongoose;

const retentionPolicySchema = new Schema(
    {
        category: { type: String, required: true, unique: true, trim: true, uppercase: true },
        retentionDays: { type: Number, required: true, min: 1, validate: Number.isInteger },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
    },
    { timestamps: true, collection: 'retention_policies' }
);

module.exports = mongoose.model('RetentionPolicy', retentionPolicySchema);
