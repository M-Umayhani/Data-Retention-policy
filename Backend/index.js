require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const policyRoutes = require('./routes/policyRoutes');
const recordRoutes = require('./routes/recordRoutes');
const reportRoutes = require('./routes/reportRoutes');
const { startArchiveJob } = require('./services/archiveService');

const app = express();
// Set FRONTEND_URL in production to allow only your frontend
app.use(cors(process.env.FRONTEND_URL ? { origin: process.env.FRONTEND_URL } : undefined));
app.use(express.json());

app.get('/', (req, res) => res.send('Data Retention API is running'));
app.use('/api/auth', authRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/reports', reportRoutes);

// Handles unexpected errors
app.use((err, req, res, next) => {
    console.error(err.message);
    const status = err.status || 500;
    res.status(status).json({ message: status === 500 ? 'Server error' : err.message });
});

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        startArchiveJob();
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => {
        console.error('Database connection failed:', err.message);
        process.exit(1);
    });