const express = require('express');
const cors = require('cors');
const path = require('path');
const puppeteer = require('puppeteer');

const app = express();
const PORT = 3506;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../dist')));

// 模拟AI优化建议
app.post('/api/ai-suggestions', async (req, res) => {
  const { resumeData } = req.body;
  
  // 模拟AI分析
  const suggestions = [
    {
      section: 'summary',
      type: 'improvement',
      message: '建议在个人简介中加入更多量化成就，如"提升团队效率30%"',
      priority: 'high'
    },
    {
      section: 'experience',
      type: 'keyword',
      message: '检测到缺少行业关键词：项目管理、跨部门协作',
      priority: 'medium'
    },
    {
      section: 'skills',
      type: 'ats',
      message: '技能部分建议按相关度排序，将最匹配岗位要求的技能放在前面',
      priority: 'medium'
    },
    {
      section: 'education',
      type: 'format',
      message: '教育经历格式正确，如GPA较高建议添加',
      priority: 'low'
    }
  ];

  res.json({ success: true, suggestions });
});

// ATS友好度检测
app.post('/api/ats-check', async (req, res) => {
  const { resumeData, template } = req.body;
  
  const checks = {
    keywords: {
      score: 78,
      status: 'good',
      feedback: '包含核心关键词，但建议增加更多行业特定术语'
    },
    format: {
      score: 92,
      status: 'excellent',
      feedback: '格式清晰，易于ATS解析'
    },
    length: {
      score: 85,
      status: 'good',
      feedback: '简历长度适中，1-2页是理想范围'
    },
    readability: {
      score: 88,
      status: 'excellent',
      feedback: '内容结构清晰，易于阅读'
    }
  };

  const overallScore = Math.round(
    (checks.keywords.score + checks.format.score + checks.length.score + checks.readability.score) / 4
  );

  res.json({
    success: true,
    overallScore,
    checks,
    recommendations: [
      '在技能部分添加更多硬技能关键词',
      '工作经验使用STAR法则描述',
      '确保联系方式在页眉清晰可见'
    ]
  });
});

// 导出PDF
app.post('/api/export-pdf', async (req, res) => {
  const { html, filename = 'resume.pdf' } = req.body;
  
  try {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });
    
    await browser.close();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF生成失败:', error);
    res.status(500).json({ success: false, error: 'PDF生成失败' });
  }
});

// 获取模板列表
app.get('/api/templates', (req, res) => {
  const templates = [
    {
      id: 'modern',
      name: '现代简约',
      category: 'free',
      description: '简洁大方的现代风格，适合大多数行业',
      preview: '/templates/modern.png'
    },
    {
      id: 'classic',
      name: '经典专业',
      category: 'free',
      description: '传统专业格式，适合金融、法律等行业',
      preview: '/templates/classic.png'
    },
    {
      id: 'creative',
      name: '创意设计',
      category: 'premium',
      description: '独特的视觉设计，适合创意行业',
      preview: '/templates/creative.png'
    },
    {
      id: 'tech',
      name: '科技感',
      category: 'premium',
      description: '专为IT从业者设计，突出技术能力',
      preview: '/templates/tech.png'
    },
    {
      id: 'executive',
      name: '高管精英',
      category: 'premium',
      description: '高端商务风格，适合管理岗位',
      preview: '/templates/executive.png'
    }
  ];
  
  res.json({ success: true, templates });
});

// 获取定价方案
app.get('/api/pricing', (req, res) => {
  const plans = [
    {
      id: 'free',
      name: '基础版',
      price: 0,
      features: [
        '2个免费模板',
        '基础简历编辑',
        'PDF导出',
        '基础ATS检测'
      ]
    },
    {
      id: 'pro',
      name: '专业版',
      price: 29,
      period: '月',
      popular: true,
      features: [
        '全部5个模板',
        '高级简历编辑',
        '无限PDF导出',
        '完整ATS检测',
        'AI优化建议',
        '优先客服支持'
      ]
    },
    {
      id: 'enterprise',
      name: '企业版',
      price: 99,
      period: '月',
      features: [
        '专业版全部功能',
        '团队协作',
        '品牌定制',
        'API接口',
        '专属客户经理'
      ]
    }
  ];
  
  res.json({ success: true, plans });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 前端路由兜底
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 简历生成器服务器运行在 http://localhost:${PORT}`);
});
