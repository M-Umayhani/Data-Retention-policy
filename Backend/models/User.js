const mongoose = require('mongoose');
const { Schema } = mongoose;
const { ROLES } = require('./constants');

const userSchema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        passwordHash: { type: String, required: true, select: false },
        role: { type: String, enum: Object.values(ROLES), default: ROLES.USER, required: true }
    },
    { timestamps: true }
);

userSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('User', userSchema);    