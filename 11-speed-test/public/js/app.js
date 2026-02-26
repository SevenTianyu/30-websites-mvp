/**
 * 网站速度测试工具 - 前端逻辑
 */

document.addEventListener('DOMContentLoaded', () => {
  const urlInput = document.getElementById('urlInput');
  const testBtn = document.getElementById('testBtn');
  const btnText = testBtn.querySelector('.btn-text');
  const btnLoading = testBtn.querySelector('.btn-loading');
  const errorMessage = document.getElementById('errorMessage');
  const resultsSection = document.getElementById('results');

  // 绑定事件
  testBtn.addEventListener('click', runTest);
  urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') runTest();
  });

  async function runTest() {
    const url = urlInput.value.trim();
    
    if (!url) {
      showError('请输入网站URL');
      return;
    }

    // 重置状态
    hideError();
    setLoading(true);
    resultsSection.style.display = 'none';

    try {
      const response = await fetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || '测试失败');
      }

      displayResults(data);
      
    } catch (error) {
      showError(error.message || '测试过程中发生错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  }

  function setLoading(isLoading) {
    testBtn.disabled = isLoading;
    btnText.style.display = isLoading ? 'none' : 'inline';
    btnLoading.style.display = isLoading ? 'flex' : 'none';
  }

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
  }

  function hideError() {
    errorMessage.style.display = 'none';
  }

  function displayResults(data) {
    // 显示结果区域
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // 更新概览
    updateOverview(data);
    
    // 更新指标
    updateMetrics(data.webVitals, data.loadTime);
    
    // 更新资源分析
    updateResourceStats(data.resourceStats);
    
    // 更新详细计时
    updateTimingGrid(data.webVitals);
    
    // 更新页面信息
    updatePageInfo(data.pageInfo);
    
    // 更新优化建议
    updateSuggestions(data.suggestions);
  }

  function updateOverview(data) {
    const score = data.score;
    const scoreCircle = document.getElementById('scoreCircle');
    const scoreValue = document.getElementById('scoreValue');
    
    // 设置分数圆环
    const deg = (score / 100) * 360;
    scoreCircle.style.setProperty('--score-deg', `${deg}deg`);
    
    // 根据分数设置颜色
    let color = '#22c55e'; // green
    if (score < 50) color = '#ef4444'; // red
    else if (score < 80) color = '#f59e0b'; // yellow
    
    scoreCircle.style.background = `conic-gradient(${color} 0deg, ${color} ${deg}deg, var(--bg-card) ${deg}deg)`;
    scoreValue.textContent = score;
    
    // 页面信息
    document.getElementById('pageTitle').textContent = data.pageInfo.title;
    document.getElementById('testUrl').textContent = data.url;
    document.getElementById('testTime').textContent = `测试时间: ${new Date(data.timestamp).toLocaleString('zh-CN')}`;
  }

  function updateMetrics(vitals, loadTime) {
    // 加载时间
    const loadTimeSec = (loadTime / 1000).toFixed(2);
    document.getElementById('loadTime').textContent = `${loadTimeSec}s`;
    updateBar('loadTimeBar', loadTime, 5000);
    
    // FCP
    const fcpMs = Math.round(vitals.firstContentfulPaint);
    document.getElementById('fcp').textContent = `${fcpMs}ms`;
    updateBar('fcpBar', fcpMs, 3000);
    
    // DCL
    const dclMs = Math.round(vitals.domContentLoaded);
    document.getElementById('dcl').textContent = `${dclMs}ms`;
    updateBar('dclBar', dclMs, 3000);
    
    // 资源数量
    document.getElementById('resourceCount').textContent = vitals.resourceCount;
  }

  function updateBar(id, value, max) {
    const bar = document.getElementById(id);
    const percentage = Math.min((value / max) * 100, 100);
    bar.style.width = `${percentage}%`;
    
    // 设置颜色
    let color = '#22c55e';
    if (percentage > 80) color = '#ef4444';
    else if (percentage > 50) color = '#f59e0b';
    
    bar.style.background = color;
  }

  function updateResourceStats(stats) {
    document.getElementById('totalSize').textContent = stats.totalSizeFormatted;
    
    const breakdown = document.getElementById('resourceBreakdown');
    breakdown.innerHTML = '';
    
    const icons = {
      html: '📄',
      js: '⚙️',
      css: '🎨',
      images: '🖼️',
      fonts: '🔤',
      other: '📦'
    };
    
    const labels = {
      html: 'HTML',
      js: 'JavaScript',
      css: 'CSS',
      images: '图片',
      fonts: '字体',
      other: '其他'
    };
    
    Object.entries(stats).forEach(([key, value]) => {
      if (key === 'totalSize' || key === 'totalSizeFormatted') return;
      
      const item = document.createElement('div');
      item.className = 'resource-item';
      item.innerHTML = `
        <div class="resource-item-icon">${icons[key] || '📦'}</div>
        <div class="resource-item-count">${value.count}</div>
        <div class="resource-item-size">${formatBytes(value.size)}</div>
        <div class="resource-item-label">${labels[key] || key}</div>
      `;
      breakdown.appendChild(item);
    });
  }

  function updateTimingGrid(vitals) {
    const grid = document.getElementById('timingGrid');
    grid.innerHTML = '';
    
    const timings = [
      { label: 'DNS查询', value: vitals.dnsLookup, unit: 'ms', max: 200 },
      { label: 'TCP连接', value: vitals.tcpConnection, unit: 'ms', max: 300 },
      { label: '服务器响应', value: vitals.serverResponse, unit: 'ms', max: 1000 },
      { label: 'DOM处理', value: vitals.domProcessing, unit: 'ms', max: 2000 },
      { label: '首屏绘制', value: Math.round(vitals.firstPaint), unit: 'ms', max: 2000 },
      { label: '完全加载', value: Math.round(vitals.loadComplete), unit: 'ms', max: 5000 }
    ];
    
    timings.forEach(timing => {
      const item = document.createElement('div');
      item.className = 'timing-item';
      
      let statusClass = 'good';
      if (timing.value > timing.max * 1.5) statusClass = 'danger';
      else if (timing.value > timing.max) statusClass = 'warning';
      
      item.innerHTML = `
        <span class="timing-label">${timing.label}</span>
        <span class="timing-value ${statusClass}">${Math.round(timing.value)}${timing.unit}</span>
      `;
      grid.appendChild(item);
    });
  }

  function updatePageInfo(info) {
    const grid = document.getElementById('pageInfoGrid');
    grid.innerHTML = '';
    
    const items = [
      { label: '标题长度', value: info.title.length + ' 字符', check: info.title.length > 0 },
      { label: 'Meta描述', value: info.description === '未设置' ? '❌ 未设置' : '✓ 已设置', check: info.description !== '未设置' },
      { label: 'H1标题', value: info.h1Count + ' 个', check: info.h1Count === 1 },
      { label: '图片数量', value: info.imageCount + ' 张', check: true },
      { label: '图片Alt缺失', value: info.imageWithoutAlt + ' 张', check: info.imageWithoutAlt === 0 },
      { label: '链接数量', value: info.linkCount + ' 个', check: true },
      { label: 'JavaScript文件', value: info.scriptCount + ' 个', check: info.scriptCount < 15 },
      { label: 'CSS文件', value: info.cssFileCount + ' 个', check: info.cssFileCount < 5 },
      { label: 'Viewport', value: info.hasViewport ? '✓ 已设置' : '❌ 未设置', check: info.hasViewport },
      { label: '字符编码', value: info.hasCharset ? '✓ 已设置' : '❌ 未设置', check: info.hasCharset }
    ];
    
    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'page-info-item';
      
      let valueClass = '';
      if (typeof item.check !== 'undefined') {
        valueClass = item.check ? 'good' : 'warning';
      }
      
      div.innerHTML = `
        <div class="page-info-label">${item.label}</div>
        <div class="page-info-value ${valueClass}">${item.value}</div>
      `;
      grid.appendChild(div);
    });
  }

  function updateSuggestions(suggestions) {
    const list = document.getElementById('suggestionsList');
    list.innerHTML = '';
    
    if (suggestions.length === 0) {
      list.innerHTML = `
        <div class="suggestion-item info">
          <div class="suggestion-title">🎉 太棒了！</div>
          <div class="suggestion-desc">未检测到明显问题，您的网站表现良好。</div>
        </div>
      `;
      return;
    }
    
    suggestions.forEach(s => {
      const item = document.createElement('div');
      item.className = `suggestion-item ${s.type}`;
      
      item.innerHTML = `
        <div class="suggestion-header">
          <span class="suggestion-type">${getTypeLabel(s.type)}</span>
          <span class="suggestion-category">${s.category}</span>
        </div>
        <div class="suggestion-title">${s.title}</div>
        <div class="suggestion-desc">${s.description}</div>
        <div class="suggestion-action">${s.action}</div>
      `;
      list.appendChild(item);
    });
  }

  function getTypeLabel(type) {
    const labels = {
      critical: '严重',
      warning: '警告',
      info: '提示'
    };
    return labels[type] || type;
  }

  function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }
});
