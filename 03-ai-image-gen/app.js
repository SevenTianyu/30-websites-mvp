/**
 * AI 图片生成器 - 前端应用
 * 支持模拟生成和真实 API 集成
 */

// 配置
const CONFIG = {
    // 模拟生成延迟（毫秒）
    SIMULATE_DELAY: 2000,
    // 最大历史记录数量
    MAX_HISTORY: 20,
    // 是否使用模拟模式（false 则尝试调用真实 API）
    USE_SIMULATION: true,
    // 图片生成 API 配置（如需真实 API，请配置此处）
    API: {
        endpoint: '', // 例如: 'https://api.example.com/v1/images/generations'
        key: '',      // API 密钥
        model: ''     // 模型名称
    }
};

// 风格映射
const STYLE_PROMPTS = {
    realistic: 'realistic photo, high quality, detailed, 8k, professional photography',
    anime: 'anime style, manga art, japanese animation, vibrant colors, detailed',
    oil: 'oil painting, classical art, textured brushstrokes, masterpiece, museum quality',
    watercolor: 'watercolor painting, soft colors, artistic, flowing, delicate',
    sketch: 'pencil sketch, hand drawn, monochrome, detailed line art',
    digital: 'digital art, concept art, trending on artstation, highly detailed',
    '3d': '3d render, octane render, blender, cgi, photorealistic render',
    pixel: 'pixel art, 8-bit, retro game style, low resolution, dithering'
};

// DOM 元素
const elements = {
    prompt: document.getElementById('prompt'),
    style: document.getElementById('style'),
    size: document.getElementById('size'),
    generateBtn: document.getElementById('generateBtn'),
    btnText: document.querySelector('.btn-text'),
    btnLoading: document.querySelector('.btn-loading'),
    resultSection: document.getElementById('resultSection'),
    resultImage: document.getElementById('resultImage'),
    downloadBtn: document.getElementById('downloadBtn'),
    regenerateBtn: document.getElementById('regenerateBtn'),
    historyGrid: document.getElementById('historyGrid'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn')
};

// 历史记录
let history = JSON.parse(localStorage.getItem('aiImageHistory') || '[]');

// 初始化
function init() {
    loadHistory();
    bindEvents();
}

// 绑定事件
function bindEvents() {
    elements.generateBtn.addEventListener('click', handleGenerate);
    elements.downloadBtn.addEventListener('click', handleDownload);
    elements.regenerateBtn.addEventListener('click', handleRegenerate);
    elements.clearHistoryBtn.addEventListener('click', clearHistory);
    
    // 回车快捷键
    elements.prompt.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            handleGenerate();
        }
    });
}

// 处理生成
async function handleGenerate() {
    const prompt = elements.prompt.value.trim();
    if (!prompt) {
        showToast('请输入图片描述', 'error');
        elements.prompt.focus();
        return;
    }

    setLoading(true);

    try {
        const style = elements.style.value;
        const size = elements.size.value;
        
        let imageUrl;
        
        if (CONFIG.USE_SIMULATION) {
            // 模拟生成
            imageUrl = await simulateGenerate(prompt, style, size);
        } else {
            // 真实 API 调用
            imageUrl = await callRealAPI(prompt, style, size);
        }

        // 显示结果
        displayResult(imageUrl, prompt, style, size);
        
        // 添加到历史记录
        addToHistory(imageUrl, prompt, style, size);
        
        showToast('图片生成成功！', 'success');
        
    } catch (error) {
        console.error('生成失败:', error);
        showToast('生成失败，请重试', 'error');
    } finally {
        setLoading(false);
    }
}

// 模拟图片生成
async function simulateGenerate(prompt, style, size) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, CONFIG.SIMULATE_DELAY));
    
    // 使用 Pollinations.ai 免费 API 作为示例
    // 这是一个无需 API Key 的免费图片生成服务
    const enhancedPrompt = `${prompt}, ${STYLE_PROMPTS[style] || ''}`;
    const encodedPrompt = encodeURIComponent(enhancedPrompt);
    
    // Pollinations.ai 免费图片 API
    const [width, height] = size.split('x');
    const seed = Math.floor(Math.random() * 1000000);
    
    return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`;
}

// 真实 API 调用示例（需要配置 API 密钥）
async function callRealAPI(prompt, style, size) {
    const enhancedPrompt = `${prompt}, ${STYLE_PROMPTS[style] || ''}`;
    
    const response = await fetch(CONFIG.API.endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.API.key}`
        },
        body: JSON.stringify({
            model: CONFIG.API.model,
            prompt: enhancedPrompt,
            size: size,
            n: 1
        })
    });

    if (!response.ok) {
        throw new Error(`API 错误: ${response.status}`);
    }

    const data = await response.json();
    return data.data[0].url;
}

// 显示结果
function displayResult(imageUrl, prompt, style, size) {
    elements.resultImage.src = imageUrl;
    elements.resultImage.alt = prompt;
    elements.resultSection.style.display = 'block';
    
    // 存储当前图片数据用于下载
    elements.resultImage.dataset.url = imageUrl;
    elements.resultImage.dataset.prompt = prompt;
    
    // 滚动到结果区域
    elements.resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 处理下载
async function handleDownload() {
    const imageUrl = elements.resultImage.dataset.url;
    const prompt = elements.resultImage.dataset.prompt;
    
    if (!imageUrl) {
        showToast('没有可下载的图片', 'error');
        return;
    }

    try {
        showToast('正在下载...', 'success');
        
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-image-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
    } catch (error) {
        console.error('下载失败:', error);
        // 如果 blob 下载失败，尝试直接打开
        window.open(imageUrl, '_blank');
    }
}

// 处理重新生成
function handleRegenerate() {
    handleGenerate();
}

// 添加到历史记录
function addToHistory(imageUrl, prompt, style, size) {
    const item = {
        id: Date.now(),
        url: imageUrl,
        prompt: prompt,
        style: style,
        size: size,
        timestamp: new Date().toISOString()
    };

    history.unshift(item);
    
    // 限制历史记录数量
    if (history.length > CONFIG.MAX_HISTORY) {
        history = history.slice(0, CONFIG.MAX_HISTORY);
    }

    localStorage.setItem('aiImageHistory', JSON.stringify(history));
    loadHistory();
}

// 加载历史记录
function loadHistory() {
    if (history.length === 0) {
        elements.historyGrid.innerHTML = '<div class="empty-history">暂无历史记录</div>';
        return;
    }

    elements.historyGrid.innerHTML = history.map(item => `
        <div class="history-item" onclick="loadFromHistory(${item.id})" title="${escapeHtml(item.prompt)}">
            <img src="${item.url}" alt="${escapeHtml(item.prompt)}" loading="lazy">
            <div class="history-item-info">
                <p>${escapeHtml(item.prompt)}</p>
                <span>${formatDate(item.timestamp)} · ${getStyleName(item.style)}</span>
            </div>
        </div>
    `).join('');
}

// 从历史记录加载
function loadFromHistory(id) {
    const item = history.find(h => h.id === id);
    if (!item) return;

    elements.prompt.value = item.prompt;
    elements.style.value = item.style;
    elements.size.value = item.size;
    
    displayResult(item.url, item.prompt, item.style, item.size);
    
    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 清空历史记录
function clearHistory() {
    if (history.length === 0) return;
    
    if (confirm('确定要清空所有历史记录吗？')) {
        history = [];
        localStorage.removeItem('aiImageHistory');
        loadHistory();
        showToast('历史记录已清空', 'success');
    }
}

// 设置加载状态
function setLoading(loading) {
    elements.generateBtn.disabled = loading;
    elements.btnText.style.display = loading ? 'none' : 'inline';
    elements.btnLoading.style.display = loading ? 'flex' : 'none';
}

// 显示提示消息
function showToast(message, type = 'success') {
    // 移除已有 toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// 工具函数：HTML 转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 工具函数：格式化日期
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    // 小于 1 小时
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return minutes < 1 ? '刚刚' : `${minutes}分钟前`;
    }
    
    // 小于 24 小时
    if (diff < 86400000) {
        return `${Math.floor(diff / 3600000)}小时前`;
    }
    
    // 其他情况
    return date.toLocaleDateString('zh-CN');
}

// 工具函数：获取风格名称
function getStyleName(style) {
    const names = {
        realistic: '写实',
        anime: '动漫',
        oil: '油画',
        watercolor: '水彩',
        sketch: '素描',
        digital: '数字艺术',
        '3d': '3D渲染',
        pixel: '像素艺术'
    };
    return names[style] || style;
}

// 启动应用
document.addEventListener('DOMContentLoaded', init);

// 暴露全局函数供 HTML 调用
window.loadFromHistory = loadFromHistory;
