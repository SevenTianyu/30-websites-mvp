let trendChart = null;

// 分析单个关键词
async function analyzeKeyword() {
    const keyword = document.getElementById('keywordInput').value.trim();
    
    if (!keyword) {
        alert('请输入关键词');
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`/api/analyze?keyword=${encodeURIComponent(keyword)}`);
        const data = await response.json();
        
        if (data.error) {
            alert(data.error);
            return;
        }
        
        displayResults(data);
    } catch (error) {
        console.error('Error:', error);
        alert('分析失败，请重试');
    } finally {
        hideLoading();
    }
}

// 批量分析
async function batchAnalyze() {
    const input = document.getElementById('batchInput').value.trim();
    
    if (!input) {
        alert('请输入关键词');
        return;
    }
    
    const keywords = input.split('\n').map(k => k.trim()).filter(k => k);
    
    if (keywords.length === 0) {
        alert('请输入有效的关键词');
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch('/api/batch-analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ keywords })
        });
        
        const data = await response.json();
        displayBatchResults(data);
    } catch (error) {
        console.error('Error:', error);
        alert('批量分析失败，请重试');
    } finally {
        hideLoading();
    }
}

// 显示分析结果
function displayResults(data) {
    document.getElementById('results').classList.remove('hidden');
    document.getElementById('batchResults').classList.add('hidden');
    
    // 主关键词
    document.getElementById('mainKeyword').textContent = data.keyword;
    
    // 搜索量
    document.getElementById('searchVolume').textContent = formatNumber(data.searchVolume);
    
    // 关键词难度
    document.getElementById('keywordDifficulty').textContent = data.keywordDifficulty;
    const difficultyFill = document.getElementById('difficultyFill');
    difficultyFill.style.width = `${data.keywordDifficulty}%`;
    
    // CPC
    document.getElementById('cpc').textContent = `$${data.cpc}`;
    
    // 竞争程度
    document.getElementById('competition').textContent = data.competition;
    
    // 趋势图
    renderTrendChart(data.trend);
    
    // 长尾关键词表格
    renderLongTailTable(data.longTailKeywords);
    
    // 相关关键词表格
    renderRelatedTable(data.relatedKeywords);
    
    // 竞争对手表格
    renderCompetitorsTable(data.competitors);
}

// 显示批量分析结果
function displayBatchResults(data) {
    document.getElementById('results').classList.add('hidden');
    document.getElementById('batchResults').classList.remove('hidden');
    
    const tbody = document.querySelector('#batchTable tbody');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${item.keyword}</strong></td>
            <td>${formatNumber(item.searchVolume)}</td>
            <td>${item.keywordDifficulty}</td>
            <td>$${item.cpc}</td>
            <td><span class="badge badge-${item.competition.toLowerCase()}">${item.competition}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// 渲染趋势图
function renderTrendChart(trendData) {
    const ctx = document.getElementById('trendChart').getContext('2d');
    
    if (trendChart) {
        trendChart.destroy();
    }
    
    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: trendData.map(d => d.month),
            datasets: [{
                label: '搜索趋势',
                data: trendData.map(d => d.value),
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// 渲染长尾关键词表格
function renderLongTailTable(keywords) {
    const tbody = document.querySelector('#longTailTable tbody');
    tbody.innerHTML = '';
    
    keywords.slice(0, 15).forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.keyword}</td>
            <td>${formatNumber(item.volume)}</td>
            <td>${getDifficultyBadge(item.difficulty)}</td>
        `;
        tbody.appendChild(tr);
    });
}

// 渲染相关关键词表格
function renderRelatedTable(keywords) {
    const tbody = document.querySelector('#relatedTable tbody');
    tbody.innerHTML = '';
    
    keywords.slice(0, 10).forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.keyword}</td>
            <td>${formatNumber(item.volume)}</td>
            <td>${getDifficultyBadge(item.difficulty)}</td>
        `;
        tbody.appendChild(tr);
    });
}

// 渲染竞争对手表格
function renderCompetitorsTable(competitors) {
    const tbody = document.querySelector('#competitorsTable tbody');
    tbody.innerHTML = '';
    
    competitors.forEach((comp, index) => {
        const tr = document.createElement('tr');
        const scoreLevel = comp.authority >= 80 ? 'high' : comp.authority >= 60 ? 'medium' : 'low';
        
        tr.innerHTML = `
            <td>#${index + 1}</td>
            <td><strong>${comp.domain}</strong></td>
            <td data-score="${scoreLevel}">${comp.authority}/100</td>
            <td>${formatNumber(comp.backlinks)}</td>
            <td>${formatNumber(comp.estimatedTraffic)}</td>
            <td>${comp.contentQuality}%</td>
        `;
        tbody.appendChild(tr);
    });
}

// 获取难度徽章
function getDifficultyBadge(difficulty) {
    let color = 'success';
    let label = 'Easy';
    
    if (difficulty >= 70) {
        color = 'danger';
        label = 'Hard';
    } else if (difficulty >= 40) {
        color = 'warning';
        label = 'Medium';
    }
    
    return `<span style="color: var(--${color}); font-weight: 600;">${difficulty} (${label})</span>`;
}

// 格式化数字
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// 显示加载状态
function showLoading() {
    document.getElementById('loading').classList.remove('hidden');
}

// 隐藏加载状态
function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}

// 回车键搜索
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('keywordInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            analyzeKeyword();
        }
    });
});
