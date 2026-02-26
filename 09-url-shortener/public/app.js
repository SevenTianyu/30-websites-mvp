// API 基础 URL
const API_BASE = window.location.origin;

// DOM 元素
const longUrlInput = document.getElementById('longUrl');
const enableCustomCodeCheckbox = document.getElementById('enableCustomCode');
const customCodeInput = document.getElementById('customCode');
const shortenBtn = document.getElementById('shortenBtn');
const resultSection = document.getElementById('resultSection');
const errorSection = document.getElementById('errorSection');
const shortUrlInput = document.getElementById('shortUrl');
const copyBtn = document.getElementById('copyBtn');
const originalUrlLink = document.getElementById('originalUrl');
const errorMessage = document.getElementById('errorMessage');
const urlsList = document.getElementById('urlsList');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadUrlsList();
    setupEventListeners();
});

// 事件监听
function setupEventListeners() {
    // 自定义短码开关
    enableCustomCodeCheckbox.addEventListener('change', (e) => {
        customCodeInput.disabled = !e.target.checked;
        if (e.target.checked) {
            customCodeInput.focus();
        }
    });

    // 生成短链接
    shortenBtn.addEventListener('click', createShortUrl);

    // 回车提交
    longUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') createShortUrl();
    });

    customCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') createShortUrl();
    });

    // 复制按钮
    copyBtn.addEventListener('click', () => {
        copyToClipboard(shortUrlInput.value);
    });
}

// 创建短链接
async function createShortUrl() {
    const longUrl = longUrlInput.value.trim();
    const customCode = enableCustomCodeCheckbox.checked ? customCodeInput.value.trim() : null;

    if (!longUrl) {
        showError('请输入长链接');
        return;
    }

    // 显示加载状态
    setLoading(true);
    hideResult();
    hideError();

    try {
        const response = await fetch(`${API_BASE}/api/shorten`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ url: longUrl, customCode })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || '创建短链接失败');
        }

        showResult(data);
        loadUrlsList(); // 刷新列表

        // 清空输入
        longUrlInput.value = '';
        customCodeInput.value = '';
        enableCustomCodeCheckbox.checked = false;
        customCodeInput.disabled = true;

    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(false);
    }
}

// 显示结果
function showResult(data) {
    shortUrlInput.value = data.shortUrl;
    originalUrlLink.href = data.longUrl;
    originalUrlLink.textContent = truncateUrl(data.longUrl, 60);
    resultSection.style.display = 'block';
    errorSection.style.display = 'none';
}

// 隐藏结果
function hideResult() {
    resultSection.style.display = 'none';
}

// 显示错误
function showError(message) {
    errorMessage.textContent = message;
    errorSection.style.display = 'block';
    resultSection.style.display = 'none';
}

// 隐藏错误
function hideError() {
    errorSection.style.display = 'none';
}

// 设置加载状态
function setLoading(loading) {
    shortenBtn.disabled = loading;
    shortenBtn.querySelector('.btn-text').style.display = loading ? 'none' : 'inline';
    shortenBtn.querySelector('.btn-loading').style.display = loading ? 'inline' : 'none';
}

// 复制到剪贴板
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('已复制到剪贴板！', 'success');
    } catch (err) {
        // 降级方案
        const input = document.createElement('input');
        input.value = text;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast('已复制到剪贴板！', 'success');
    }
}

// 加载短链接列表
async function loadUrlsList() {
    try {
        const response = await fetch(`${API_BASE}/api/urls`);
        const data = await response.json();

        if (data.success && data.urls.length > 0) {
            renderUrlsList(data.urls);
        } else {
            urlsList.innerHTML = '<p class="empty-message">暂无短链接，快来创建一个吧！</p>';
        }
    } catch (error) {
        console.error('加载列表失败:', error);
        urlsList.innerHTML = '<p class="empty-message">加载失败，请刷新重试</p>';
    }
}

// 渲染短链接列表
function renderUrlsList(urls) {
    const html = urls.map(url => `
        <div class="url-item">
            <div class="url-info">
                <div class="url-short">
                    <a href="${url.shortUrl}" target="_blank">${url.shortUrl}</a>
                    ${url.isCustom ? '<span class="custom-badge">自定义</span>' : ''}
                </div>
                <div class="url-original" title="${escapeHtml(url.longUrl)}">${truncateUrl(url.longUrl, 50)}</div>
            </div>
            <div class="url-stats">
                <span class="click-count">👆 ${url.clickCount} 次点击</span>
                <div class="url-actions">
                    <button class="btn-icon" title="复制" onclick="copyToClipboard('${url.shortUrl}')">📋</button>
                </div>
            </div>
        </div>
    `).join('');

    urlsList.innerHTML = html;
}

// 截断 URL 显示
function truncateUrl(url, maxLength) {
    if (url.length <= maxLength) return url;
    return url.substring(0, maxLength - 3) + '...';
}

// HTML 转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Toast 提示
function showToast(message, type = 'success') {
    // 移除已有的 toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // 触发动画
    setTimeout(() => toast.classList.add('show'), 10);

    // 自动隐藏
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// 暴露全局函数供 HTML 调用
window.copyToClipboard = copyToClipboard;
