const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ROLES } = require('../models/constants');

// POST /api/auth/register
const register = async (req, res) => {
    const { name, email, password, adminSecret } = req.body || {};

    if ([name, email, password].some((v) => typeof v !== 'string' || !v.trim())) {
        return res.status(400).json({ message: 'name, email and password are required' });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: 'password must be at least 6 characters' });
    }

   

    // ADMIN only when the correct secret is sent, otherwise USER
    let role = ROLES.USER;
    if (adminSecret) {
        if (!process.env.ADMIN_SECRET || adminSecret !== process.env.ADMIN_SECRET) {
            return res.status(403).json({ message: 'Invalid admin secret' });
        }
        role = ROLES.ADMIN;
    }

    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) {
        return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role });

    res.status(201).json({ message: 'Registered successfully', user });
};

// POST /api/auth/login
const login = async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ token, user });
};

module.exports = { register, login };