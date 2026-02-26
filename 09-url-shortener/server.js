const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3509;

const urlMap = new Map();
const statsMap = new Map();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 生成短码
function generateShortCode() {
    return Math.random().toString(36).substring(2, 8);
}

// 创建短链接
app.post('/api/shorten', (req, res) => {
    const { url, customCode } = req.body;
    if (!url) return res.status(400).json({ error: 'URL不能为空' });
    
    const shortCode = customCode || generateShortCode();
    if (urlMap.has(shortCode)) {
        return res.status(400).json({ error: '短码已存在' });
    }
    
    urlMap.set(shortCode, url);
    statsMap.set(shortCode, { clicks: 0, createdAt: new Date() });
    
    res.json({ 
        shortUrl: `http://localhost:${PORT}/${shortCode}`,
        shortCode,
        originalUrl: url
    });
});

// 跳转
app.get('/:code', (req, res) => {
    const url = urlMap.get(req.params.code);
    if (!url) return res.status(404).send('链接不存在');
    
    const stats = statsMap.get(req.params.code);
    if (stats) stats.clicks++;
    
    res.redirect(url);
});

// 获取统计
app.get('/api/stats/:code', (req, res) => {
    const stats = statsMap.get(req.params.code);
    if (!stats) return res.status(404).json({ error: '链接不存在' });
    
    res.json({
        shortCode: req.params.code,
        originalUrl: urlMap.get(req.params.code),
        ...stats
    });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`🔗 短链接服务运行在 http://localhost:${PORT}`));
