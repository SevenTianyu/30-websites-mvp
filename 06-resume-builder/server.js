const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3506;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ATS评分分析
app.post('/api/ats-score', (req, res) => {
  const { content } = req.body;
  let score = 70;
  const suggestions = [];
  
  if (content.includes('经验') || content.includes('经历')) score += 10;
  else suggestions.push('建议添加工作经验');
  
  if (content.includes('技能') || content.includes('熟练')) score += 10;
  else suggestions.push('建议添加技能描述');
  
  if (content.length > 500) score += 5;
  
  res.json({ score: Math.min(100, score), suggestions });
});

// AI优化建议（模拟）
app.post('/api/ai-optimize', (req, res) => {
  const { section } = req.body;
  const suggestions = {
    experience: ['使用STAR法则描述经历', '量化成果，如"提升30%效率"', '使用动词开头'],
    skills: ['按重要程度排序', '区分熟练程度', '添加相关证书'],
    summary: ['控制在3-4句话', '突出核心优势', '针对目标岗位']
  };
  res.json({ suggestions: suggestions[section] || ['内容清晰', '格式统一'] });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`📝 简历生成器运行在 http://localhost:${PORT}`));
