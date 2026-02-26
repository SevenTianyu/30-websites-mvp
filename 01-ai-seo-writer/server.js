const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 安全中间件
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
      connectSrc: ["'self'", "https://api.stripe.com"],
      frameSrc: ["'self'", "https://js.stripe.com"],
      imgSrc: ["'self'", "data:", "https:"],
    }
  }
}));

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// 速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP 100次请求
  message: { error: '请求过于频繁，请稍后再试' }
});
app.use('/api/', limiter);

// 更严格的生成限制
const generateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1小时
  max: (req) => req.user?.plan === 'pro' ? 100 : 5, // 免费用户5次，付费100次
  keyGenerator: (req) => req.ip,
  message: { error: '已达到生成限制，请升级专业版或稍后再试' }
});

// 模拟用户数据（实际项目中使用数据库）
const users = new Map();
const contents = new Map();

// 模拟AI生成内容
function generateMockContent(keyword, options = {}) {
  const { tone = 'professional', length = 'medium', language = 'zh' } = options;
  
  const templates = {
    zh: {
      intro: `在当今数字化时代，${keyword}已经成为企业和个人关注的焦点。本文将深入探讨${keyword}的核心概念、最佳实践以及未来发展趋势。`,
      sections: [
        `## 什么是${keyword}？\n\n${keyword}是指...（这里将展开详细解释）`,
        `## ${keyword}的重要性\n\n理解${keyword}对于...至关重要。`,
        `## ${keyword}的最佳实践\n\n1. 明确目标\n2. 制定策略\n3. 持续优化`,
        `## 常见误区\n\n许多人在${keyword}方面存在以下误解...`,
        `## 未来趋势\n\n展望未来，${keyword}将继续 evolve...`
      ],
      conclusion: `总之，${keyword}是一个值得深入研究的领域。通过本文的介绍，希望你对${keyword}有了更全面的认识。`
    },
    en: {
      intro: `In today's digital landscape, ${keyword} has become a focal point for businesses and individuals alike. This article explores the core concepts, best practices, and future trends of ${keyword}.`,
      sections: [
        `## What is ${keyword}?\n\n${keyword} refers to...`,
        `## Why ${keyword} Matters\n\nUnderstanding ${keyword} is crucial for...`,
        `## Best Practices\n\n1. Set clear goals\n2. Develop strategy\n3. Continuous optimization`,
        `## Common Mistakes\n\nMany people have misconceptions about ${keyword}...`,
        `## Future Trends\n\nLooking ahead, ${keyword} will continue to evolve...`
      ],
      conclusion: `In conclusion, ${keyword} is a field worth exploring. We hope this article has given you a comprehensive understanding.`
    }
  };

  const content = templates[language];
  const wordCount = length === 'short' ? 2 : length === 'long' ? 5 : 3;
  
  let article = content.intro + '\n\n';
  for (let i = 0; i < wordCount; i++) {
    article += content.sections[i] + '\n\n';
  }
  article += content.conclusion;

  return article;
}

// SEO分析函数
function analyzeSEO(content, keyword) {
  const wordCount = content.split(/\s+/).length;
  const keywordCount = (content.match(new RegExp(keyword, 'gi')) || []).length;
  const keywordDensity = ((keywordCount / wordCount) * 100).toFixed(2);
  
  // 可读性评分（简化版Flesch Reading Ease）
  const sentences = content.split(/[.!?。！？]+/).filter(s => s.trim());
  const avgWordsPerSentence = wordCount / (sentences.length || 1);
  const readabilityScore = Math.max(0, Math.min(100, 100 - (avgWordsPerSentence - 10) * 5));
  
  // 标题结构检查
  const h1Count = (content.match(/^# /gm) || []).length;
  const h2Count = (content.match(/^## /gm) || []).length;
  const h3Count = (content.match(/^### /gm) || []).length;
  
  // 建议
  const suggestions = [];
  if (keywordDensity < 1) suggestions.push('关键词密度偏低，建议适当增加关键词出现频率');
  if (keywordDensity > 3) suggestions.push('关键词密度偏高，可能被搜索引擎视为关键词堆砌');
  if (h1Count === 0) suggestions.push('缺少H1标题，建议添加主标题');
  if (h2Count < 2) suggestions.push('H2标题较少，建议增加小标题提升结构');
  if (wordCount < 300) suggestions.push('内容较短，建议扩充到500字以上');
  if (readabilityScore < 60) suggestions.push('可读性较低，建议简化句子结构');
  
  return {
    wordCount,
    keywordCount,
    keywordDensity: `${keywordDensity}%`,
    readabilityScore: Math.round(readabilityScore),
    structure: { h1: h1Count, h2: h2Count, h3: h3Count },
    suggestions,
    overallScore: Math.min(100, Math.round(
      (keywordDensity >= 1 && keywordDensity <= 3 ? 25 : 15) +
      (readabilityScore * 0.4) +
      (h2Count >= 2 ? 15 : 5) +
      (wordCount >= 500 ? 20 : wordCount / 25)
    ))
  };
}

// ===== API 路由 =====

// 生成内容
app.post('/api/generate', generateLimiter, async (req, res) => {
  try {
    const { keyword, options = {} } = req.body;
    
    if (!keyword || keyword.trim().length < 2) {
      return res.status(400).json({ error: '请输入有效的关键词' });
    }

    // 模拟AI生成延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const content = generateMockContent(keyword, options);
    const seoAnalysis = analyzeSEO(content, keyword);
    
    // 保存到历史（实际使用数据库）
    const contentId = Date.now().toString();
    contents.set(contentId, {
      id: contentId,
      keyword,
      content,
      analysis: seoAnalysis,
      createdAt: new Date(),
      ip: req.ip
    });

    res.json({
      success: true,
      contentId,
      content,
      analysis: seoAnalysis,
      remainingGenerations: req.rateLimit?.remaining || 'unlimited'
    });
  } catch (error) {
    console.error('Generate error:', error);
    res.status(500).json({ error: '生成失败，请重试' });
  }
});

// 分析现有内容
app.post('/api/analyze', async (req, res) => {
  try {
    const { content, keyword } = req.body;
    
    if (!content || content.trim().length < 50) {
      return res.status(400).json({ error: '内容太短，至少需要50个字符' });
    }

    const analysis = analyzeSEO(content, keyword || '');
    
    res.json({
      success: true,
      analysis
    });
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({ error: '分析失败' });
  }
});

// 获取定价计划
app.get('/api/pricing', (req, res) => {
  res.json({
    plans: [
      {
        id: 'free',
        name: '免费版',
        price: 0,
        priceCny: 0,
        features: [
          '每月5次内容生成',
          '基础SEO分析',
          '标准模板',
          '广告支持'
        ],
        limits: {
          generationsPerMonth: 5,
          maxWords: 800
        }
      },
      {
        id: 'pro',
        name: '专业版',
        price: 29,
        priceCny: 199,
        period: 'month',
        features: [
          '每月100次内容生成',
          '高级SEO分析',
          '所有模板和语气',
          '导出Word/PDF',
          '优先支持',
          '无广告'
        ],
        limits: {
          generationsPerMonth: 100,
          maxWords: 3000
        },
        popular: true
      },
      {
        id: 'business',
        name: '企业版',
        price: 99,
        priceCny: 699,
        period: 'month',
        features: [
          '无限内容生成',
          'AI深度优化',
          '批量生成',
          'API访问',
          '团队协作',
          '专属客服'
        ],
        limits: {
          generationsPerMonth: 'unlimited',
          maxWords: 10000
        }
      }
    ]
  });
});

// 创建Stripe结账会话（模拟）
app.post('/api/create-checkout-session', async (req, res) => {
  const { planId } = req.body;
  
  // 实际项目中使用Stripe
  res.json({
    success: true,
    message: 'Stripe集成需要配置密钥',
    planId,
    checkoutUrl: `#checkout-${planId}`
  });
});

// 关键词建议
app.get('/api/keywords', async (req, res) => {
  const { q } = req.query;
  
  if (!q || q.length < 2) {
    return res.json({ suggestions: [] });
  }
  
  // 模拟关键词建议
  const suggestions = [
    `${q}教程`,
    `${q}是什么`,
    `${q}怎么用`,
    `最佳${q}`,
    `${q}推荐`,
    `${q}评测`,
    `${q}价格`,
    `${q}对比`,
    `如何学习${q}`,
    `${q}入门指南`
  ];
  
  res.json({ suggestions: suggestions.slice(0, 8) });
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
  console.log(`🚀 AI SEO Writer 服务器运行在 http://localhost:${PORT}`);
  console.log(`📊 环境: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
