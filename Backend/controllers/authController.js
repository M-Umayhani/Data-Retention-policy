const authService = require('../services/authService');

// POST /api/auth/register
const register = async (req, res) => {
    const user = await authService.registerUser(req.body || {});
    res.status(201).json({ message: 'Registered successfully', user });
};

// POST /api/auth/login
const login = async (req, res) => {
    const result = await authService.loginUser(req.body || {});
    res.json(result);
};

module.exports = { register, login };