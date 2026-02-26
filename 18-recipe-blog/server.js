const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3518;

// 加载食谱数据
const recipes = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'recipes.json'), 'utf8'));

// 安全中间件
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    }
  }
}));

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);

// 获取所有食谱
app.get('/api/recipes', (req, res) => {
  const { category, cuisine, difficulty, search } = req.query;
  let result = recipes;

  if (category) {
    result = result.filter(r => r.category === category);
  }
  if (cuisine) {
    result = result.filter(r => r.cuisine === cuisine);
  }
  if (difficulty) {
    result = result.filter(r => r.difficulty === difficulty);
  }
  if (search) {
    const keyword = search.toLowerCase();
    result = result.filter(r => 
      r.title.toLowerCase().includes(keyword) ||
      r.tags.some(t => t.toLowerCase().includes(keyword))
    );
  }

  res.json({ recipes: result, total: result.length });
});

// 获取单个食谱
app.get('/api/recipes/:id', (req, res) => {
  const recipe = recipes.find(r => r.id === parseInt(req.params.id));
  if (!recipe) {
    return res.status(404).json({ error: '食谱不存在' });
  }
  res.json(recipe);
});

// 获取分类列表
app.get('/api/categories', (req, res) => {
  const categories = [...new Set(recipes.map(r => r.category))];
  const cuisines = [...new Set(recipes.map(r => r.cuisine))];
  res.json({ categories, cuisines });
});

// 营养计算器
app.post('/api/nutrition', (req, res) => {
  const { ingredients } = req.body;
  // 简化的营养计算
  const nutrition = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  };
  
  // 这里应该根据食材数据库计算，简化处理
  res.json({ nutrition, message: '营养计算功能演示' });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 首页
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🍳 美食食谱博客运行在 http://localhost:${PORT}`);
});
