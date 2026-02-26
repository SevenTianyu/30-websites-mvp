/**
 * AI SEO Writer - 增强版服务器
 * 集成真实 AI API 的内容生成
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const { generateContent } = require('./services/ai');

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
            connectSrc: ["'self'", "https://api.stripe.com", "https://api.openai.com", "https://api.moonshot.cn"],
            frameSrc: ["'self'", "https://js.stripe.com"],
            imgSrc: ["'self'", "data:", "https:"],
        }
    }
}));

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// 内存存储（生产环境应使用数据库）
const usageStore = new Map(); // IP -> { count, resetTime }
const contentStore = new Map();

// 速率限制配置
const createGenerateLimiter = () => {
    return rateLimit({
        windowMs: 60 * 60 * 1000, // 1小时
        max: (req) => {
            const identifier = req.headers['x-forwarded-for'] || req.ip;
            const userUsage = usageStore.get(identifier);
            // 免费用户限制5次/小时
            return userUsage?.isPro ? 100 : 5;
        },
        keyGenerator: (req) => req.headers['x-forwarded-for'] || req.ip,
        handler: (req, res) => {
            res.status(429).json({ 
                error: '已达到生成限制，请升级专业版或稍后再试',
                upgradeUrl: '/#pricing'
            });
        }
    });
};

// ===== SEO 分析函数 =====

function analyzeSEO(content, keyword) {
    // 字数统计
    const cleanContent = content.replace(/[#*\-_\[\]()]/g, '');
    const wordCount = language => {
        if (language === 'zh') {
            return cleanContent.replace(/\s/g, '').length;
        }
        return cleanContent.split(/\s+/).filter(w => w.length > 0).length;
    };
    const totalWords = wordCount('zh');
    
    // 关键词统计
    const keywordRegex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const keywordMatches = content.match(keywordRegex) || [];
    const keywordCount = keywordMatches.length;
    const keywordDensity = totalWords > 0 ? ((keywordCount / totalWords) * 100).toFixed(2) : 0;
    
    // 标题结构分析
    const h1Matches = content.match(/^# .+/gm) || [];
    const h2Matches = content.match(/^## .+/gm) || [];
    const h3Matches = content.match(/^### .+/gm) || [];
    
    // 可读性分析（简化版）
    const sentences = content.split(/[.!?。！？]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = totalWords / (sentences.length || 1);
    
    // 可读性评分 (0-100)
    let readabilityScore;
    if (totalWords < 100) {
        readabilityScore = 50;
    } else {
        // 基于平均句长的简化评分
        const optimalLength = 25; // 中文最优平均句长
        const deviation = Math.abs(avgSentenceLength - optimalLength);
        readabilityScore = Math.max(0, Math.min(100, 100 - deviation * 2));
    }
    
    // 生成建议
    const suggestions = [];
    
    if (keywordDensity < 1) {
        suggestions.push({
            type: 'warning',
            message: `关键词密度偏低 (${keywordDensity}%)，建议适当增加"${keyword}"的出现频率，保持在1-3%之间`
        });
    } else if (keywordDensity > 3) {
        suggestions.push({
            type: 'error',
            message: `关键词密度偏高 (${keywordDensity}%)，可能被搜索引擎视为关键词堆砌，建议降低密度`
        });
    } else {
        suggestions.push({
            type: 'success',
            message: `关键词密度适中 (${keywordDensity}%)，符合SEO最佳实践`
        });
    }
    
    if (h1Matches.length === 0) {
        suggestions.push({
            type: 'error',
            message: '缺少H1标题，建议添加一个包含关键词的主标题'
        });
    } else if (h1Matches.length > 1) {
        suggestions.push({
            type: 'warning',
            message: '存在多个H1标题，建议每篇文章只保留一个H1'
        });
    } else {
        suggestions.push({
            type: 'success',
            message: 'H1标题设置正确'
        });
    }
    
    if (h2Matches.length < 2) {
        suggestions.push({
            type: 'warning',
            message: 'H2标题较少，建议添加更多小标题来提升内容结构和可读性'
        });
    } else {
        suggestions.push({
            type: 'success',
            message: `内容结构良好，包含 ${h2Matches.length} 个H2标题`
        });
    }
    
    if (totalWords < 300) {
        suggestions.push({
            type: 'warning',
            message: `内容较短 (${totalWords}字)，建议扩充到500字以上以获得更好的SEO效果`
        });
    } else if (totalWords >= 800) {
        suggestions.push({
            type: 'success',
            message: `内容长度适中 (${totalWords}字)，有利于搜索引擎收录`
        });
    }
    
    if (readabilityScore < 60) {
        suggestions.push({
            type: 'warning',
            message: '可读性评分较低，建议简化句子结构，使用更易懂的语言'
        });
    }
    
    // 计算总分
    const scores = {
        keywordDensity: keywordDensity >= 1 && keywordDensity <= 3 ? 25 : 15,
        readability: Math.round(readabilityScore * 0.25),
        structure: h2Matches.length >= 2 ? 20 : 10,
        length: totalWords >= 500 ? 20 : totalWords >= 300 ? 15 : 10,
        h1: h1Matches.length === 1 ? 10 : 5
    };
    
    const overallScore = Math.min(100, Object.values(scores).reduce((a, b) => a + b, 0));
    
    return {
        wordCount: totalWords,
        keywordCount,
        keywordDensity: `${keywordDensity}%`,
        readabilityScore: Math.round(readabilityScore),
        structure: {
            h1: h1Matches.length,
            h2: h2Matches.length,
            h3: h3Matches.length
        },
        avgSentenceLength: Math.round(avgSentenceLength),
        suggestions,
        overallScore,
        scores
    };
}

// ===== API 路由 =====

// 生成内容
app.post('/api/generate', createGenerateLimiter(), async (req, res) => {
    try {
        const { keyword, options = {} } = req.body;
        
        if (!keyword || keyword.trim().length < 2) {
            return res.status(400).json({ error: '请输入有效的关键词（至少2个字符）' });
        }
        
        // 记录使用
        const identifier = req.headers['x-forwarded-for'] || req.ip;
        const userUsage = usageStore.get(identifier) || { count: 0, resetTime: Date.now() + 3600000 };
        userUsage.count++;
        usageStore.set(identifier, userUsage);
        
        // 调用 AI 生成内容
        console.log(`[${new Date().toISOString()}] Generating content for: "${keyword}"`);
        const content = await generateContent(keyword, options);
        
        // SEO 分析
        const analysis = analyzeSEO(content, keyword);
        
        // 保存内容
        const contentId = Date.now().toString(36) + Math.random().toString(36).substr(2);
        contentStore.set(contentId, {
            id: contentId,
            keyword,
            content,
            analysis,
            createdAt: new Date(),
            ip: identifier
        });
        
        // 清理旧数据（保留最近100条）
        if (contentStore.size > 100) {
            const oldestKey = contentStore.keys().next().value;
            contentStore.delete(oldestKey);
        }
        
        res.json({
            success: true,
            contentId,
            content,
            analysis,
            remainingGenerations: Math.max(0, 5 - userUsage.count),
            isMock: !process.env.AI_API_KEY
        });
        
    } catch (error) {
        console.error('Generate error:', error);
        res.status(500).json({ 
            error: '生成失败，请重试',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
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

// 获取内容
app.get('/api/content/:id', (req, res) => {
    const content = contentStore.get(req.params.id);
    if (!content) {
        return res.status(404).json({ error: '内容不存在或已过期' });
    }
    res.json(content);
});

// 获取定价
app.get('/api/pricing', (req, res) => {
    res.json({
        plans: [
            {
                id: 'free',
                name: '免费版',
                price: 0,
                priceCny: 0,
                features: [
                    '每月5次AI内容生成',
                    '基础SEO分析',
                    '标准模板和语气',
                    '导出Markdown格式',
                    '广告支持',
                    '社区支持'
                ],
                limits: { generationsPerMonth: 5, maxWords: 800 }
            },
            {
                id: 'pro',
                name: '专业版',
                price: 29,
                priceCny: 199,
                period: 'month',
                features: [
                    '每月100次AI内容生成',
                    '高级SEO分析报告',
                    '所有模板和语气风格',
                    '导出Word/PDF/HTML',
                    '关键词建议',
                    '内容历史记录',
                    '优先AI响应',
                    '无广告体验',
                    '邮件支持'
                ],
                limits: { generationsPerMonth: 100, maxWords: 3000 },
                popular: true
            },
            {
                id: 'business',
                name: '企业版',
                price: 99,
                priceCny: 699,
                period: 'month',
                features: [
                    '无限AI内容生成',
                    '深度SEO优化建议',
                    '批量内容生成',
                    'API访问接口',
                    '团队协作功能(5人)',
                    '自定义AI模型',
                    '白标解决方案',
                    '专属客户经理',
                    '7x24小时技术支持'
                ],
                limits: { generationsPerMonth: 'unlimited', maxWords: 10000 }
            }
        ],
        yearlyDiscount: 0.8
    });
});

// 创建结账会话
app.post('/api/create-checkout-session', async (req, res) => {
    const { planId, isYearly = false } = req.body;
    
    // 这里应该集成 Stripe
    // 示例代码，实际需要配置 Stripe 密钥
    if (!process.env.STRIPE_SECRET_KEY) {
        return res.json({
            success: false,
            message: '支付系统正在配置中，请稍后重试',
            planId,
            demo: true
        });
    }
    
    try {
        // const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
        // const session = await stripe.checkout.sessions.create({...});
        res.json({
            success: true,
            checkoutUrl: '/checkout/success'
        });
    } catch (error) {
        res.status(500).json({ error: '创建结账会话失败' });
    }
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
        `${q}入门指南`,
        `最佳${q}`,
        `${q}推荐`,
        `${q}评测`,
        `${q}价格`,
        `${q}和${q}的区别`,
        `如何学习${q}`,
        `${q}常见问题`,
        `${q}发展趋势`
    ].filter((v, i, a) => a.indexOf(v) === i).slice(0, 8);
    
    res.json({ suggestions });
});

// 获取使用统计
app.get('/api/usage', (req, res) => {
    const identifier = req.headers['x-forwarded-for'] || req.ip;
    const usage = usageStore.get(identifier) || { count: 0, resetTime: Date.now() + 3600000 };
    
    res.json({
        used: usage.count,
        remaining: Math.max(0, 5 - usage.count),
        resetTime: usage.resetTime,
        isPro: usage.isPro || false
    });
});

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        aiEnabled: !!process.env.AI_API_KEY,
        aiProvider: process.env.AI_PROVIDER || 'mock'
    });
});

// 首页
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 处理
app.use((req, res) => {
    res.status(404).json({ error: '接口不存在' });
});

// 错误处理
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        error: '服务器内部错误',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

app.listen(PORT, () => {
    console.log('\n🚀 ===================================');
    console.log('   AI SEO Writer 服务器已启动');
    console.log('   ===================================');
    console.log(`   📍 本地访问: http://localhost:${PORT}`);
    console.log(`   🌍 环境模式: ${process.env.NODE_ENV || 'development'}`);
    console.log(`   🤖 AI 模式: ${process.env.AI_API_KEY ? process.env.AI_PROVIDER || 'openai' : '演示模式（配置 AI_API_KEY 启用真实AI）'}`);
    console.log('   ===================================\n');
});

module.exports = app;
