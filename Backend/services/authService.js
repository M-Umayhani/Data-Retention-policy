const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ROLES } = require('../models/constants');

// An error that carries an HTTP status code
const fail = (status, message) => Object.assign(new Error(message), { status });

const registerUser = async ({ name, email, password, adminSecret }) => {
    if ([name, email, password].some((v) => typeof v !== 'string' || !v.trim())) {
        throw fail(400, 'name, email and password are required');
    }
    if (password.length < 6) {
        throw fail(400, 'password must be at least 6 characters');
    }

    let role = ROLES.USER;
    if (adminSecret) {
        if (!process.env.ADMIN_SECRET || adminSecret !== process.env.ADMIN_SECRET) {
            throw fail(403, 'Invalid admin secret');
        }
        role = ROLES.ADMIN;
    }

    if (await User.findOne({ email: email.trim().toLowerCase() })) {
        throw fail(409, 'Email already registered');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    return User.create({ name, email, passwordHash, role });
};

const loginUser = async ({ email, password }) => {
    if (typeof email !== 'string' || typeof password !== 'string') {
        throw fail(400, 'email and password are required');
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw fail(401, 'Invalid email or password');
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return { token, user };
};

module.exports = { registerUser, loginUser };