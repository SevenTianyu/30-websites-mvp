const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3515;

app.use(cors());
app.use(express.static('public'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`🎨 在线白板运行在 http://localhost:${PORT}`));
