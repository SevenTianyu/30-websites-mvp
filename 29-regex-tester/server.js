const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3529;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const commonRegex = [
    { name: '邮箱', pattern: '^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$', description: '验证电子邮箱格式' },
    { name: '手机号', pattern: '^1[3-9]\\d{9}$', description: '中国手机号' },
    { name: 'URL', pattern: '^https?://[\\w.-]+(?:\\.[a-zA-Z]{2,})+[/\\w.-]*$', description: '网址链接' },
    { name: 'IP地址', pattern: '^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$', description: 'IPv4地址' },
    { name: '日期(YYYY-MM-DD)', pattern: '^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$', description: '日期格式' },
    { name: '中文字符', pattern: '[\\u4e00-\\u9fa5]+', description: '匹配中文' }
];

app.post('/api/test', (req, res) => {
    const { pattern, text, flags = '' } = req.body;
    try {
        const regex = new RegExp(pattern, flags);
        const matches = text.match(regex);
        res.json({ 
            success: true, 
            matches: matches || [],
            matchCount: matches ? matches.length : 0
        });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

app.get('/api/presets', (req, res) => {
    res.json({ presets: commonRegex });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`🔍 正则表达式测试运行在 http://localhost:${PORT}`));
