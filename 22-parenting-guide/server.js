const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3522;

const articles = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'articles.json'), 'utf8'));

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/api/articles', (req, res) => {
  const { category, ageGroup, search } = req.query;
  let result = articles;
  if (category) result = result.filter(a => a.category === category);
  if (ageGroup) result = result.filter(a => a.ageGroup === ageGroup);
  if (search) {
    const keyword = search.toLowerCase();
    result = result.filter(a => a.title.includes(keyword) || a.tags.some(t => t.includes(keyword)));
  }
  res.json({ articles: result, total: result.length });
});

app.get('/api/articles/:id', (req, res) => {
  const article = articles.find(a => a.id === parseInt(req.params.id));
  if (!article) return res.status(404).json({ error: '文章不存在' });
  res.json(article);
});

app.get('/api/categories', (req, res) => {
  const categories = [...new Set(articles.map(a => a.category))];
  res.json({ categories });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`👶 育儿知识库运行在 http://localhost:${PORT}`));
