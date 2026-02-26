const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3512;

const forms = new Map();
const submissions = new Map();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 创建表单
app.post('/api/forms', (req, res) => {
    const { title, fields } = req.body;
    const formId = Date.now().toString(36);
    forms.set(formId, { id: formId, title, fields, createdAt: new Date() });
    submissions.set(formId, []);
    res.json({ formId, shareUrl: `http://localhost:${PORT}/form/${formId}` });
});

// 获取表单
app.get('/api/forms/:id', (req, res) => {
    const form = forms.get(req.params.id);
    if (!form) return res.status(404).json({ error: '表单不存在' });
    res.json(form);
});

// 提交表单
app.post('/api/forms/:id/submit', (req, res) => {
    const form = forms.get(req.params.id);
    if (!form) return res.status(404).json({ error: '表单不存在' });
    
    const submission = { ...req.body, submittedAt: new Date() };
    submissions.get(req.params.id).push(submission);
    res.json({ success: true });
});

// 获取提交数据
app.get('/api/forms/:id/submissions', (req, res) => {
    const data = submissions.get(req.params.id) || [];
    res.json({ submissions: data, count: data.length });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`📝 表单生成器运行在 http://localhost:${PORT}`));
