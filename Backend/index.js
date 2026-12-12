require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const policyRoutes = require('./routes/policyRoutes');
const recordRoutes = require('./routes/recordRoutes');
const reportRoutes = require('./routes/reportRoutes');
const { startArchiveJob } = require('./services/archiveService');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
// Set FRONTEND_URL in production to allow only your frontend
app.use(cors(process.env.FRONTEND_URL ? { origin: process.env.FRONTEND_URL } : undefined));
app.use(express.json());

app.get('/', (req, res) => res.send('Data Retention API is running'));
app.use('/api/auth', authRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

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