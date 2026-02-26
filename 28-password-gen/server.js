const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3528;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.post('/api/generate', (req, res) => {
    const { length = 16, uppercase = true, lowercase = true, numbers = true, symbols = false } = req.body;
    
    let chars = '';
    if (lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (numbers) chars += '0123456789';
    if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    if (!chars) return res.status(400).json({ error: '至少选择一种字符类型' });
    
    let password = '';
    const randomBytes = crypto.randomBytes(length);
    for (let i = 0; i < length; i++) {
        password += chars[randomBytes[i] % chars.length];
    }
    
    // 计算强度
    let strength = '弱';
    let score = 0;
    if (length >= 8) score++;
    if (length >= 12) score++;
    if (uppercase && lowercase) score++;
    if (numbers) score++;
    if (symbols) score++;
    
    if (score >= 4) strength = '强';
    else if (score >= 2) strength = '中';
    
    res.json({ password, strength, score });
});

app.post('/api/check-strength', (req, res) => {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: '密码不能为空' });
    
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    
    let strength = '弱';
    if (score >= 4) strength = '强';
    else if (score >= 2) strength = '中';
    
    res.json({ strength, score: score * 20 });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`🔐 密码生成器运行在 http://localhost:${PORT}`));
