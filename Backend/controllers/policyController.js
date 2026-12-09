const policyService = require('../services/policyService');

// POST /api/policies (ADMIN)
const createPolicy = async (req, res) => {
    const policy = await policyService.createPolicy(req.body || {}, req.user.id);
    res.status(201).json(policy);
};

// GET /api/policies (USER and ADMIN)
const getPolicies = async (req, res) => {
    res.json(await policyService.getPolicies());
};

// PUT /api/policies/:id (ADMIN)
const updatePolicy = async (req, res) => {
    res.json(await policyService.updatePolicy(req.params.id, req.body || {}));
};

module.exports = { createPolicy, getPolicies, updatePolicy };