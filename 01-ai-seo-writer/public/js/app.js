/**
 * AI SEO Writer - 前端应用
 */

// 状态管理
const state = {
    currentContent: null,
    currentAnalysis: null,
    remainingGenerations: 5,
    pricingPlans: [],
    isGenerating: false
};

// DOM 元素
const elements = {
    keywordInput: document.getElementById('keyword'),
    toneSelect: document.getElementById('tone'),
    lengthSelect: document.getElementById('length'),
    languageSelect: document.getElementById('language'),
    generateBtn: document.getElementById('generateBtn'),
    resultContent: document.getElementById('resultContent'),
    resultActions: document.getElementById('resultActions'),
    seoPanel: document.getElementById('seoPanel'),
    seoScore: document.getElementById('seoScore'),
    seoScoreFill: document.getElementById('seoScoreFill'),
    wordCount: document.getElementById('wordCount'),
    keywordDensity: document.getElementById('keywordDensity'),
    readabilityScore: document.getElementById('readabilityScore'),
    suggestionsList: document.getElementById('suggestionsList'),
    usageInfo: document.getElementById('usageInfo'),
    pricingGrid: document.getElementById('pricingGrid'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage'),
    keywordSuggestions: document.getElementById('keywordSuggestions'),
    copyBtn: document.getElementById('copyBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    analyzeBtn: document.getElementById('analyzeBtn'),
    billingToggle: document.getElementById('billingToggle')
};

// 初始化
function init() {
    bindEvents();
    loadPricing();
    checkHealth();
}

// 绑定事件
function bindEvents() {
    // 生成按钮
    elements.generateBtn.addEventListener('click', handleGenerate);
    
    // 关键词输入建议
    elements.keywordInput.addEventListener('input', debounce(handleKeywordInput, 300));
    
    // 标签切换
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', handleTabSwitch);
    });
    
    // 复制按钮
    elements.copyBtn.addEventListener('click', handleCopy);
    
    // 下载按钮
    elements.downloadBtn.addEventListener('click', handleDownload);
    
    // 重新分析按钮
    elements.analyzeBtn.addEventListener('click', handleReanalyze);
    
    // 定价切换
    elements.billingToggle.addEventListener('change', handleBillingToggle);
    
    // 升级按钮
    document.getElementById('upgradeBtn').addEventListener('click', () => {
        document.getElementById('pricing').scrollIntoView({ behavior: 'smooth' });
    });
    
    // 移动端菜单
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        document.querySelector('.nav-links').classList.toggle('active');
    });
    
    // 点击外部关闭建议
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#keyword')) {
            elements.keywordSuggestions.classList.remove('active');
        }
    });
}

// 生成内容
async function handleGenerate() {
    if (state.isGenerating) return;
    
    const keyword = elements.keywordInput.value.trim();
    if (!keyword) {
        showToast('请输入关键词', 'error');
        return;
    }
    
    state.isGenerating = true;
    setLoading(true);
    
    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                keyword,
                options: {
                    tone: elements.toneSelect.value,
                    length: elements.lengthSelect.value,
                    language: elements.languageSelect.value
                }
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || '生成失败');
        }
        
        state.currentContent = data.content;
        state.currentAnalysis = data.analysis;
        state.remainingGenerations = data.remainingGenerations;
        
        displayContent(data.content);
        displayAnalysis(data.analysis);
        updateUsageInfo();
        
        showToast('内容生成成功！');
        
        // 滚动到结果
        document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        showToast(error.message, 'error');
        console.error('Generate error:', error);
    } finally {
        state.isGenerating = false;
        setLoading(false);
    }
}

// 显示内容
function displayContent(content) {
    elements.resultContent.innerHTML = `
        <div class="generated-content">
            ${markdownToHtml(content)}
        </div>
    `;
    elements.resultActions.classList.remove('hidden');
}

// Markdown 转 HTML（简化版）
function markdownToHtml(markdown) {
    return markdown
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
        .replace(/^\d+\. (.*$)/gim, '<li>$1</li>')
        .replace(/\n/gim, '<br>');
}

// 显示SEO分析
function displayAnalysis(analysis) {
    elements.seoPanel.classList.remove('hidden');
    
    // 更新分数
    elements.seoScore.textContent = analysis.overallScore;
    elements.seoScoreFill.style.width = `${analysis.overallScore}%`;
    
    // 更新指标
    elements.wordCount.textContent = analysis.wordCount.toLocaleString();
    elements.keywordDensity.textContent = analysis.keywordDensity;
    elements.readabilityScore.textContent = analysis.readabilityScore;
    
    // 更新建议
    elements.suggestionsList.innerHTML = analysis.suggestions
        .map(s => `<li>${s}</li>`)
        .join('') || '<li>内容看起来很棒！没有发现明显问题。</li>';
}

// 关键词输入处理
async function handleKeywordInput(e) {
    const query = e.target.value.trim();
    if (query.length < 2) {
        elements.keywordSuggestions.classList.remove('active');
        return;
    }
    
    try {
        const response = await fetch(`/api/keywords?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data.suggestions.length > 0) {
            elements.keywordSuggestions.innerHTML = data.suggestions
                .map(s => `<div class="keyword-suggestion" data-value="${s}">${s}</div>`)
                .join('');
            elements.keywordSuggestions.classList.add('active');
            
            // 绑定点击事件
            elements.keywordSuggestions.querySelectorAll('.keyword-suggestion').forEach(el => {
                el.addEventListener('click', () => {
                    elements.keywordInput.value = el.dataset.value;
                    elements.keywordSuggestions.classList.remove('active');
                });
            });
        }
    } catch (error) {
        console.error('Keyword suggestions error:', error);
    }
}

// 标签切换
function handleTabSwitch(e) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    const tab = e.target.dataset.tab;
    if (tab === 'content') {
        if (state.currentContent) {
            displayContent(state.currentContent);
        }
    } else if (tab === 'analysis') {
        if (state.currentAnalysis) {
            displayAnalysis(state.currentAnalysis);
        }
    }
}

// 复制内容
function handleCopy() {
    if (!state.currentContent) return;
    
    navigator.clipboard.writeText(state.currentContent).then(() => {
        showToast('内容已复制到剪贴板');
    }).catch(() => {
        showToast('复制失败', 'error');
    });
}

// 下载内容
function handleDownload() {
    if (!state.currentContent) return;
    
    const blob = new Blob([state.currentContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `article-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('文件下载成功');
}

// 重新分析
async function handleReanalyze() {
    if (!state.currentContent) return;
    
    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                content: state.currentContent,
                keyword: elements.keywordInput.value
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            state.currentAnalysis = data.analysis;
            displayAnalysis(data.analysis);
            showToast('分析完成');
        }
    } catch (error) {
        showToast('分析失败', 'error');
    }
}

// 加载定价
async function loadPricing() {
    try {
        const response = await fetch('/api/pricing');
        const data = await response.json();
        state.pricingPlans = data.plans;
        renderPricing(data.plans, false);
    } catch (error) {
        console.error('Load pricing error:', error);
    }
}

// 渲染定价卡片
function renderPricing(plans, isYearly) {
    const discount = isYearly ? 0.8 : 1;
    
    elements.pricingGrid.innerHTML = plans.map(plan => {
        const price = isYearly ? Math.round(plan.priceCny * discount) : plan.priceCny;
        const period = isYearly ? '年' : '月';
        
        return `
            <div class="pricing-card ${plan.popular ? 'popular' : ''}">
                ${plan.popular ? '<div class="popular-badge">最受欢迎</div>' : ''}
                <div class="pricing-header">
                    <h3 class="pricing-name">${plan.name}</h3>
                    <div class="pricing-price">
                        ¥${price}
                        <span>/${period}</span>
                    </div>
                    ${plan.price > 0 ? `<div class="pricing-period">或 $${Math.round(plan.price * discount)}/${period}</div>` : ''}
                </div>
                <ul class="pricing-features">
                    ${plan.features.map(f => `
                        <li>
                            <i class="fas fa-check"></i>
                            ${f}
                        </li>
                    `).join('')}
                </ul>
                <button class="btn ${plan.price === 0 ? 'btn-secondary' : 'btn-primary'}" 
                        onclick="handleSubscribe('${plan.id}')">
                    ${plan.price === 0 ? '免费开始' : '立即订阅'}
                </button>
            </div>
        `;
    }).join('');
}

// 处理定价切换
function handleBillingToggle(e) {
    renderPricing(state.pricingPlans, e.target.checked);
}

// 订阅处理
async function handleSubscribe(planId) {
    if (planId === 'free') {
        document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
        return;
    }
    
    try {
        const response = await fetch('/api/create-checkout-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ planId })
        });
        
        const data = await response.json();
        
        if (data.checkoutUrl) {
            showToast('Stripe支付需要配置密钥，这是演示版本');
        }
    } catch (error) {
        showToast('订阅失败', 'error');
    }
}

// 更新使用信息
function updateUsageInfo() {
    elements.usageInfo.innerHTML = `
        <i class="fas fa-info-circle"></i>
        <span>免费版剩余次数：${state.remainingGenerations}/5 次本月</span>
    `;
}

// 设置加载状态
function setLoading(isLoading) {
    const btnText = elements.generateBtn.querySelector('span');
    const spinner = elements.generateBtn.querySelector('.spinner');
    
    if (isLoading) {
        btnText.textContent = '生成中...';
        spinner.classList.remove('hidden');
        elements.generateBtn.disabled = true;
    } else {
        btnText.textContent = '生成内容';
        spinner.classList.add('hidden');
        elements.generateBtn.disabled = false;
    }
}

// 显示提示
function showToast(message, type = 'success') {
    elements.toastMessage.textContent = message;
    elements.toast.querySelector('i').className = type === 'error' 
        ? 'fas fa-exclamation-circle' 
        : 'fas fa-check-circle';
    elements.toast.querySelector('i').style.color = type === 'error' 
        ? 'var(--danger)' 
        : 'var(--secondary)';
    
    elements.toast.classList.add('show');
    
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 健康检查
async function checkHealth() {
    try {
        const response = await fetch('/api/health');
        const data = await response.json();
        console.log('Server health:', data.status);
    } catch (error) {
        console.warn('Server health check failed:', error);
    }
}

// 启动应用
document.addEventListener('DOMContentLoaded', init);
