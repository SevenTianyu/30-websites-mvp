/**
 * AI 内容生成服务
 * 支持多种 AI 提供商：OpenAI、Kimi、Claude 等
 */

const axios = require('axios');

// 生成内容的主函数
async function generateContent(keyword, options = {}) {
    const { 
        tone = 'professional', 
        length = 'medium', 
        language = 'zh',
        aiProvider = process.env.AI_PROVIDER || 'mock'
    } = options;
    
    const apiKey = process.env.AI_API_KEY;
    
    // 如果没有配置 AI API，使用模拟数据
    if (!apiKey || aiProvider === 'mock') {
        return generateMockContent(keyword, options);
    }
    
    // 构建提示词
    const prompt = buildPrompt(keyword, tone, length, language);
    
    try {
        switch (aiProvider) {
            case 'openai':
                return await generateWithOpenAI(prompt, apiKey);
            case 'kimi':
                return await generateWithKimi(prompt, apiKey);
            case 'claude':
                return await generateWithClaude(prompt, apiKey);
            default:
                return generateMockContent(keyword, options);
        }
    } catch (error) {
        console.error('AI generation error:', error);
        // 失败时返回模拟内容
        return generateMockContent(keyword, options);
    }
}

// 构建提示词
function buildPrompt(keyword, tone, length, language) {
    const lengths = {
        short: '500字左右',
        medium: '1000字左右',
        long: '2000字左右'
    };
    
    const tones = {
        professional: '专业正式',
        casual: '轻松随意',
        friendly: '友好亲和',
        persuasive: '说服力强'
    };
    
    if (language === 'zh') {
        return `请围绕"${keyword}"这个主题，写一篇${lengths[length]}的文章。

要求：
1. 语气风格：${tones[tone]}
2. 包含SEO友好的标题和副标题
3. 文章结构清晰，有引言、正文段落和结论
4. 内容要有价值，适合发布在网站或博客上
5. 使用Markdown格式

请生成一篇完整的、可以直接发布的文章。`;
    } else {
        return `Please write an article about "${keyword}" with approximately ${length === 'short' ? '500' : length === 'long' ? '2000' : '1000'} words.

Requirements:
1. Tone: ${tone}
2. Include SEO-friendly headings and subheadings
3. Clear structure with introduction, body paragraphs, and conclusion
4. Valuable content suitable for website or blog publication
5. Use Markdown format

Please generate a complete, ready-to-publish article.`;
    }
}

// OpenAI API
async function generateWithOpenAI(prompt, apiKey) {
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: process.env.AI_MODEL || 'gpt-3.5-turbo',
        messages: [
            { role: 'system', content: 'You are a professional content writer specializing in SEO-optimized articles.' },
            { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000
    }, {
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        timeout: 60000
    });
    
    return response.data.choices[0].message.content;
}

// Kimi API
async function generateWithKimi(prompt, apiKey) {
    const response = await axios.post('https://api.moonshot.cn/v1/chat/completions', {
        model: process.env.AI_MODEL || 'moonshot-v1-8k',
        messages: [
            { role: 'system', content: 'You are a professional content writer specializing in SEO-optimized articles.' },
            { role: 'user', content: prompt }
        ],
        temperature: 0.7
    }, {
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        timeout: 60000
    });
    
    return response.data.choices[0].message.content;
}

// Claude API
async function generateWithClaude(prompt, apiKey) {
    const response = await axios.post('https://api.anthropic.com/v1/messages', {
        model: process.env.AI_MODEL || 'claude-3-sonnet-20240229',
        max_tokens: 2000,
        messages: [
            { role: 'user', content: prompt }
        ]
    }, {
        headers: {
            'x-api-key': apiKey,
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01'
        },
        timeout: 60000
    });
    
    return response.data.content[0].text;
}

// 模拟内容生成（用于演示）
function generateMockContent(keyword, options = {}) {
    const { tone = 'professional', length = 'medium', language = 'zh' } = options;
    
    const templates = {
        zh: {
            title: `# ${keyword}：完整指南`,
            intro: `在当今快速发展的数字时代，**${keyword}**已成为企业和个人不可忽视的重要领域。本文将深入探讨${keyword}的核心概念、最佳实践以及实用技巧，帮助你在这个领域取得成功。`,
            sections: [
                `## 什么是${keyword}？\n\n${keyword}指的是...（这是由AI生成的示例内容。在实际部署时，配置AI_API_KEY后将生成真实的、高质量的内容。）\n\n理解${keyword}的基础概念对于...`,
                `## 为什么${keyword}很重要？\n\n在竞争激烈的市场环境中，掌握${keyword}能够帮助你：\n\n1. **提升效率** - 通过正确的方法大幅提高效率\n2. **降低成本** - 优化资源配置，减少不必要的开支\n3. **增强竞争力** - 在同行中脱颖而出`,
                `## ${keyword}的最佳实践\n\n基于行业专家的经验，我们总结出以下最佳实践：\n\n### 1. 制定清晰的目标\n\n在开始之前，明确你想要达成什么目标...\n\n### 2. 持续学习和优化\n\n${keyword}是一个不断发展的领域，保持学习...\n\n### 3. 利用专业工具\n\n选择合适的工具可以事半功倍...`,
                `## 常见误区\n\n许多人在${keyword}方面存在以下误解：\n\n- ❌ 误区一：认为${keyword}很简单，不需要系统学习\n- ❌ 误区二：追求速成，忽视基础\n- ❌ 误区三：盲目跟风，不考虑自身实际情况`,
                `## 未来趋势\n\n展望未来，${keyword}领域将呈现以下发展趋势：\n\n- **智能化** - AI技术将深度融入${keyword}\n- **个性化** - 更加贴合个人需求的解决方案\n- **生态化** - 与其他领域的融合将更加紧密`
            ],
            conclusion: `## 总结\n\n通过本文的介绍，相信你对${keyword}有了更全面的认识。记住，掌握${keyword}是一个持续的过程，需要不断学习和实践。\n\n如果你正在寻找提升${keyword}能力的方法，不妨从今天开始行动。有任何问题，欢迎随时交流！`
        },
        en: {
            title: `# The Complete Guide to ${keyword}`,
            intro: `In today's rapidly evolving digital landscape, **${keyword}** has become an essential area that businesses and individuals cannot afford to ignore. This comprehensive guide explores the core concepts, best practices, and practical tips to help you succeed in this field.`,
            sections: [
                `## What is ${keyword}?\n\n${keyword} refers to... (This is sample content generated for demonstration. When you configure AI_API_KEY, it will generate real, high-quality content.)\n\nUnderstanding the fundamentals of ${keyword} is crucial for...`,
                `## Why ${keyword} Matters\n\nIn a competitive market environment, mastering ${keyword} helps you:\n\n1. **Improve efficiency** - Significantly boost productivity with the right approach\n2. **Reduce costs** - Optimize resource allocation and cut unnecessary expenses\n3. **Enhance competitiveness** - Stand out from the competition`,
                `## Best Practices for ${keyword}\n\nBased on industry expert experience, here are the best practices:\n\n### 1. Set Clear Goals\n\nBefore starting, define what you want to achieve...\n\n### 2. Continuous Learning and Optimization\n\n${keyword} is an evolving field, so keep learning...\n\n### 3. Use Professional Tools\n\nChoosing the right tools can double your results...`,
                `## Common Mistakes\n\nMany people have these misconceptions about ${keyword}:\n\n- ❌ Mistake 1: Thinking ${keyword} is simple and doesn't require systematic learning\n- ❌ Mistake 2: Pursuing quick results while neglecting fundamentals\n- ❌ Mistake 3: Following trends blindly without considering your situation`,
                `## Future Trends\n\nLooking ahead, ${keyword} will see these trends:\n\n- **Intelligence** - AI technology will deeply integrate with ${keyword}\n- **Personalization** - More tailored solutions for individual needs\n- **Ecosystem Integration** - Closer integration with other fields`
            ],
            conclusion: `## Conclusion\n\nThrough this guide, you should now have a comprehensive understanding of ${keyword}. Remember, mastering ${keyword} is a continuous process that requires ongoing learning and practice.\n\nIf you're looking to improve your ${keyword} skills, start taking action today. Feel free to reach out if you have any questions!`
        }
    };

    const content = templates[language];
    const sectionCount = length === 'short' ? 2 : length === 'long' ? 5 : 3;
    
    let article = `${content.title}\n\n${content.intro}\n\n`;
    for (let i = 0; i < sectionCount; i++) {
        article += content.sections[i] + '\n\n';
    }
    article += content.conclusion;

    return article;
}

module.exports = { generateContent };
