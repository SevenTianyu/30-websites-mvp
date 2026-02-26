const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = 3511;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.post('/api/speed-test', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL不能为空' });
    
    const startTime = Date.now();
    try {
        await axios.get(url, { timeout: 10000 });
        const loadTime = Date.now() - startTime;
        
        // 模拟Core Web Vitals
        res.json({
            url,
            loadTime,
            fcp: loadTime * 0.3,
            lcp: loadTime * 0.6,
            cls: Math.random() * 0.1,
            score: loadTime < 1000 ? 90 : loadTime < 3000 ? 70 : 50,
            suggestions: loadTime > 3000 ? ['优化图片大小', '启用Gzip压缩', '使用CDN'] : ['性能良好']
        });
    } catch (error) {
        res.status(500).json({ error: '测试失败', message: error.message });
    }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`⚡ 网站速度测试运行在 http://localhost:${PORT}`));
