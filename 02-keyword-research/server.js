const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3502;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ========== 模拟数据生成函数 ==========

// 生成随机搜索量 (基于关键词热度)
function generateSearchVolume(keyword) {
    const baseVolume = Math.floor(Math.random() * 100000) + 1000;
    const hotKeywords = ['ai', 'chatgpt', 'bitcoin', 'fitness', 'marketing', 'seo', 'crypto'];
    const isHot = hotKeywords.some(kw => keyword.toLowerCase().includes(kw));
    return isHot ? baseVolume * 5 + Math.floor(Math.random() * 50000) : baseVolume;
}

// 生成关键词难度评分 (0-100)
function generateKeywordDifficulty(keyword) {
    const length = keyword.length;
    const words = keyword.split(/\s+/).length;
    // 短词通常更难，长词通常更容易
    let difficulty = Math.max(10, Math.min(90, 100 - (length * 2) - (words * 5)));
    difficulty += Math.floor(Math.random() * 20) - 10;
    return Math.max(5, Math.min(95, difficulty));
}

// 生成长尾关键词
function generateLongTailKeywords(seed) {
    const modifiers = [
        'best', 'top', 'cheap', 'free', 'online', 'near me', 
        '2024', '2025', 'guide', 'tutorial', 'review', 'vs',
        'for beginners', 'tips', 'tools', 'software', 'services',
        'how to', 'what is', 'why use', 'benefits of', 'examples'
    ];
    const questions = [
        'how to', 'what is', 'why does', 'when should', 'where to',
        'can you', 'is it', 'does it', 'which', 'how much'
    ];
    
    const longTail = [];
    
    // 生成修饰词组合
    modifiers.forEach(mod => {
        longTail.push({
            keyword: `${mod} ${seed}`,
            volume: Math.floor(Math.random() * 5000) + 100,
            difficulty: Math.floor(Math.random() * 40) + 10
        });
        longTail.push({
            keyword: `${seed} ${mod}`,
            volume: Math.floor(Math.random() * 5000) + 100,
            difficulty: Math.floor(Math.random() * 40) + 10
        });
    });
    
    // 生成问题型关键词
    questions.forEach(q => {
        longTail.push({
            keyword: `${q} ${seed}`,
            volume: Math.floor(Math.random() * 3000) + 50,
            difficulty: Math.floor(Math.random() * 35) + 5
        });
    });
    
    // 添加一些特定长尾词
    longTail.push(
        { keyword: `${seed} for small business`, volume: 1200, difficulty: 25 },
        { keyword: `${seed} for ecommerce`, volume: 800, difficulty: 30 },
        { keyword: `enterprise ${seed}`, volume: 600, difficulty: 35 },
        { keyword: `${seed} case studies`, volume: 400, difficulty: 20 },
        { keyword: `${seed} pricing`, volume: 2500, difficulty: 28 },
        { keyword: `${seed} alternatives`, volume: 1800, difficulty: 22 }
    );
    
    return longTail.sort((a, b) => b.volume - a.volume).slice(0, 20);
}

// 生成竞争对手数据
function generateCompetitors(keyword) {
    const domains = [
        { domain: 'example.com', authority: 85 },
        { domain: 'competitor1.com', authority: 72 },
        { domain: 'marketleader.com', authority: 91 },
        { domain: 'nicheblog.com', authority: 45 },
        { domain: 'tutorialsite.com', authority: 58 },
        { domain: 'reviewhub.com', authority: 67 },
        { domain: 'industrynews.com', authority: 78 },
        { domain: 'techblog.com', authority: 82 }
    ];
    
    return domains.map(site => {
        const rank = Math.floor(Math.random() * 100) + 1;
        const backlinks = Math.floor(Math.random() * 5000) + 100;
        const estimatedTraffic = Math.floor(Math.random() * 10000) + 500;
        
        return {
            domain: site.domain,
            authority: site.authority,
            rank: rank,
            backlinks: backlinks,
            estimatedTraffic: estimatedTraffic,
            topPage: `/blog/${keyword.replace(/\s+/g, '-')}-guide`,
            contentQuality: Math.floor(Math.random() * 30) + 70
        };
    }).sort((a, b) => a.rank - b.rank);
}

// 生成趋势数据
function generateTrendData(keyword) {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const baseValue = Math.floor(Math.random() * 50) + 20;
    
    return months.map(month => ({
        month,
        value: Math.max(10, baseValue + Math.floor(Math.random() * 40) - 20)
    }));
}

// ========== API 路由 ==========

// 首页
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 关键词分析 API
app.get('/api/analyze', (req, res) => {
    const { keyword } = req.query;
    
    if (!keyword || keyword.trim() === '') {
        return res.status(400).json({ error: '请提供关键词' });
    }
    
    const cleanKeyword = keyword.trim().toLowerCase();
    
    const result = {
        keyword: cleanKeyword,
        searchVolume: generateSearchVolume(cleanKeyword),
        keywordDifficulty: generateKeywordDifficulty(cleanKeyword),
        cpc: (Math.random() * 5 + 0.5).toFixed(2),
        competition: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
        trend: generateTrendData(cleanKeyword),
        longTailKeywords: generateLongTailKeywords(cleanKeyword),
        competitors: generateCompetitors(cleanKeyword),
        relatedKeywords: generateLongTailKeywords(cleanKeyword).slice(0, 10)
    };
    
    res.json(result);
});

// 批量关键词分析
app.post('/api/batch-analyze', (req, res) => {
    const { keywords } = req.body;
    
    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
        return res.status(400).json({ error: '请提供关键词列表' });
    }
    
    const results = keywords.map(keyword => ({
        keyword: keyword.trim().toLowerCase(),
        searchVolume: generateSearchVolume(keyword),
        keywordDifficulty: generateKeywordDifficulty(keyword),
        cpc: (Math.random() * 5 + 0.5).toFixed(2),
        competition: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)]
    }));
    
    res.json(results);
});

// 长尾关键词生成 API
app.get('/api/long-tail', (req, res) => {
    const { keyword } = req.query;
    
    if (!keyword || keyword.trim() === '') {
        return res.status(400).json({ error: '请提供关键词' });
    }
    
    const longTail = generateLongTailKeywords(keyword.trim().toLowerCase());
    res.json({ keyword, longTailKeywords: longTail });
});

// 竞争对手分析 API
app.get('/api/competitors', (req, res) => {
    const { keyword } = req.query;
    
    if (!keyword || keyword.trim() === '') {
        return res.status(400).json({ error: '请提供关键词' });
    }
    
    const competitors = generateCompetitors(keyword.trim().toLowerCase());
    res.json({ keyword, competitors });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`🚀 关键词研究工具已启动`);
    console.log(`📍 访问地址: http://localhost:${PORT}`);
    console.log(`📁 静态文件目录: ${path.join(__dirname, 'public')}`);
});
