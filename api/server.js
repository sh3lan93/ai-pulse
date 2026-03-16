const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/articles', require('./routes/articles'));
app.use('/api/trends', require('./routes/trends'));
app.use('/api/sources', require('./routes/sources'));
app.use('/api/calibration', require('./routes/calibration'));
app.use('/api/stats', require('./routes/stats'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`AI Pulse API running on port ${PORT}`));
