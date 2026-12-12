// Runs when no route matches the request
const notFound = (req, res, next) => {
    res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

// Handles errors thrown from services and controllers
const errorHandler = (err, req, res, next) => {
    console.error(err.message);
    const status = err.status || 500;
    res.status(status).json({ message: status === 500 ? 'Server error' : err.message });
};

module.exports = { notFound, errorHandler };