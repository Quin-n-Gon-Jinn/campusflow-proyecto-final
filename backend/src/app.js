const express = require('express');
const cors = require('cors');
const eventsRouter = require('./routes/events');
const participantsRouter = require('./routes/participants');
const enrollmentsRouter = require('./routes/enrollments');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'CampusFlow API' });
});

app.use('/api/events', eventsRouter);
app.use('/api/participants', participantsRouter);
app.use('/api/enrollments', enrollmentsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
