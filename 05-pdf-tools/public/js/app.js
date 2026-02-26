// PDF工具套件 - 前端逻辑
(function() {
  'use strict';

  // 状态管理
  const state = {
    files: {
      merge: [],
      split: null,
      compress: null,
      convert: null
    },
    isProcessing: false,
    currentTab: 'merge'
  };

  // DOM元素
  const elements = {
    tabs: document.querySelectorAll('.tab-btn'),
    panels: document.querySelectorAll('.tab-panel'),
    resultArea: document.getElementById('result-area'),
    downloadBtn: document.getElementById('download-btn'),
    resetBtn: document.getElementById('reset-btn')
  };

  // 初始化
  function init() {
    setupTabs();
    setupUploads();
    setupButtons();
    setupReset();
  }

  // 选项卡切换
  function setupTabs() {
    elements.tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        switchTab(tabName);
      });
    });
  }

  function switchTab(tabName) {
    state.currentTab = tabName;
    
    // 更新选项卡状态
    elements.tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
    
    // 更新面板显示
    elements.panels.forEach(p => p.classList.toggle('active', p.id === `${tabName}-panel`));
    
    // 隐藏结果区域
    elements.resultArea.style.display = 'none';
    
    // 重置表单
    resetCurrentTab();
  }

  // 文件上传设置
  function setupUploads() {
    // 合并PDF上传
    setupDropZone('merge-upload', 'merge-input', handleMergeFiles, true);
    
    // 拆分PDF上传
    setupDropZone('split-upload', 'split-input', handleSplitFile);
    
    // 压缩PDF上传
    setupDropZone('compress-upload', 'compress-input', handleCompressFile);
    
    // 转换PDF上传
    setupDropZone('convert-upload', 'convert-input', handleConvertFile);
  }

  function setupDropZone(zoneId, inputId, handler, multiple = false) {
    const zone = document.getElementById(zoneId);
    const input = document.getElementById(inputId);
    
    if (!zone || !input) return;

    // 点击上传
    zone.addEventListener('click', (e) => {
      if (e.target !== input) {
        input.click();
      }
    });

    // 文件选择
    input.addEventListener('change', () => {
      if (multiple) {
        handler(Array.from(input.files));
      } else {
        handler(input.files[0]);
      }
    });

    // 拖拽上传
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('dragover');
    });

    zone.addEventListener('dragleave', () => {
      zone.classList.remove('dragover');
    });

    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      
      const files = Array.from(e.dataTransfer.files).filter(f => f.type === 'application/pdf');
      
      if (multiple) {
        handler(files);
      } else if (files.length > 0) {
        handler(files[0]);
      }
    });
  }

  // 处理合并文件
  function handleMergeFiles(files) {
    const validFiles = files.filter(f => f.type === 'application/pdf');
    
    if (validFiles.length === 0) {
      showToast('请选择PDF文件');
      return;
    }

    state.files.merge = [...state.files.merge, ...validFiles];
    updateMergeFileList();
    updateButtonState('merge-btn', state.files.merge.length > 0);
  }

  function updateMergeFileList() {
    const list = document.getElementById('merge-file-list');
    
    if (state.files.merge.length === 0) {
      list.innerHTML = '';
      return;
    }

    list.innerHTML = state.files.merge.map((file, index) => `
      <div class="file-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
        </svg>
        <span class="file-name">${file.name}</span>
        <span class="file-size">${formatFileSize(file.size)}</span>
        <button class="file-remove" data-index="${index}" title="移除">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `).join('');

    // 绑定移除按钮事件
    list.querySelectorAll('.file-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const index = parseInt(btn.dataset.index);
        state.files.merge.splice(index, 1);
        updateMergeFileList();
        updateButtonState('merge-btn', state.files.merge.length > 0);
      });
    });
  }

  // 处理拆分文件
  function handleSplitFile(file) {
    if (!file || file.type !== 'application/pdf') {
      showToast('请选择有效的PDF文件');
      return;
    }

    state.files.split = file;
    updateUploadZone('split-upload', file.name);
    updateButtonState('split-btn', true);
  }

  // 处理压缩文件
  function handleCompressFile(file) {
    if (!file || file.type !== 'application/pdf') {
      showToast('请选择有效的PDF文件');
      return;
    }

    state.files.compress = file;
    updateUploadZone('compress-upload', file.name);
    updateButtonState('compress-btn', true);
  }

  // 处理转换文件
  function handleConvertFile(file) {
    if (!file || file.type !== 'application/pdf') {
      showToast('请选择有效的PDF文件');
      return;
    }

    state.files.convert = file;
    updateUploadZone('convert-upload', file.name);
    updateButtonState('convert-btn', true);
  }

  function updateUploadZone(zoneId, filename) {
    const zone = document.getElementById(zoneId);
    zone.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
      </svg>
      <p><strong>${filename}</strong></p>
      <p class="upload-hint">点击或拖拽更换文件</p>
      <input type="file" id="${zoneId.replace('-upload', '-input')}" accept=".pdf">
    `;
    
    // 重新绑定事件
    const input = zone.querySelector('input');
    input.addEventListener('change', () => {
      const handler = zoneId === 'split-upload' ? handleSplitFile :
                      zoneId === 'compress-upload' ? handleCompressFile :
                      handleConvertFile;
      handler(input.files[0]);
    });
  }

  // 按钮设置
  function setupButtons() {
    document.getElementById('merge-btn')?.addEventListener('click', handleMerge);
    document.getElementById('split-btn')?.addEventListener('click', handleSplit);
    document.getElementById('compress-btn')?.addEventListener('click', handleCompress);
    document.getElementById('convert-btn')?.addEventListener('click', handleConvert);
  }

  // 处理合并
  async function handleMerge() {
    if (state.files.merge.length < 2) {
      showToast('请至少选择2个PDF文件');
      return;
    }

    setProcessing('merge-btn', true);

    try {
      const formData = new FormData();
      state.files.merge.forEach(file => formData.append('pdfs', file));

      const response = await fetch('/api/merge', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        showResult('PDF合并成功！', result.downloadUrl, result.filename);
      } else {
        showToast(result.error || '合并失败');
      }
    } catch (err) {
      showToast('网络错误，请稍后重试');
      console.error(err);
    } finally {
      setProcessing('merge-btn', false);
    }
  }

  // 处理拆分
  async function handleSplit() {
    const pagesInput = document.getElementById('split-pages');
    const pages = pagesInput.value.trim();

    if (!state.files.split) {
      showToast('请选择PDF文件');
      return;
    }

    if (!pages) {
      showToast('请输入页码范围');
      pagesInput.focus();
      return;
    }

    setProcessing('split-btn', true);

    try {
      const formData = new FormData();
      formData.append('pdf', state.files.split);
      formData.append('pages', pages);

      const response = await fetch('/api/split', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        showResult('PDF拆分成功！', result.downloadUrl, result.filename);
      } else {
        showToast(result.error || '拆分失败');
      }
    } catch (err) {
      showToast('网络错误，请稍后重试');
      console.error(err);
    } finally {
      setProcessing('split-btn', false);
    }
  }

  // 处理压缩
  async function handleCompress() {
    if (!state.files.compress) {
      showToast('请选择PDF文件');
      return;
    }

    setProcessing('compress-btn', true);

    try {
      const quality = document.querySelector('input[name="quality"]:checked')?.value || 'medium';
      
      const formData = new FormData();
      formData.append('pdf', state.files.compress);
      formData.append('quality', quality);

      const response = await fetch('/api/compress', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        // 显示压缩统计
        const statsDiv = document.getElementById('compress-stats');
        if (statsDiv && result.stats) {
          statsDiv.innerHTML = `
            <h4>📊 压缩结果</h4>
            <div class="stat-row">
              <div class="stat-item">
                <div class="stat-value">${formatFileSize(result.stats.originalSize)}</div>
                <div class="stat-label">原始大小</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">${formatFileSize(result.stats.compressedSize)}</div>
                <div class="stat-label">压缩后</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">-${result.stats.reduction}%</div>
                <div class="stat-label">节省空间</div>
              </div>
            </div>
          `;
          statsDiv.style.display = 'block';
        }
        
        setTimeout(() => {
          showResult('PDF压缩成功！', result.downloadUrl, result.filename);
        }, 1500);
      } else {
        showToast(result.error || '压缩失败');
      }
    } catch (err) {
      showToast('网络错误，请稍后重试');
      console.error(err);
    } finally {
      setProcessing('compress-btn', false);
    }
  }

  // 处理转换
  async function handleConvert() {
    if (!state.files.convert) {
      showToast('请选择PDF文件');
      return;
    }

    const format = document.getElementById('convert-format')?.value || 'png';
    const dpi = document.getElementById('convert-dpi')?.value || '150';

    // 检查300DPI是否为专业版功能
    if (dpi === '300') {
      showToast('300 DPI为专业版功能，请先升级');
      return;
    }

    setProcessing('convert-btn', true);

    try {
      const formData = new FormData();
      formData.append('pdf', state.files.convert);
      formData.append('format', format);
      formData.append('dpi', dpi);

      const response = await fetch('/api/convert-to-images', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        showResult(`PDF转${format.toUpperCase()}成功！共${result.pageCount}页`, 
                   result.downloadUrl, result.filename);
      } else {
        showToast(result.error || '转换失败');
      }
    } catch (err) {
      showToast('网络错误，请稍后重试');
      console.error(err);
    } finally {
      setProcessing('convert-btn', false);
    }
  }

  // 显示结果
  function showResult(message, downloadUrl, filename) {
    const resultArea = elements.resultArea;
    const messageEl = document.getElementById('result-message');
    const downloadBtn = elements.downloadBtn;

    messageEl.textContent = message;
    downloadBtn.href = downloadUrl + (filename ? `?filename=${encodeURIComponent(filename)}` : '');
    downloadBtn.download = filename || 'download';

    // 隐藏所有面板，显示结果
    elements.panels.forEach(p => p.style.display = 'none');
    resultArea.style.display = 'block';
    resultArea.classList.add('active');
  }

  // 重置设置
  function setupReset() {
    elements.resetBtn.addEventListener('click', () => {
      resetCurrentTab();
      elements.resultArea.style.display = 'none';
      elements.panels.forEach(p => {
        if (p.id === `${state.currentTab}-panel`) {
          p.style.display = 'block';
        }
      });
    });
  }

  function resetCurrentTab() {
    const tab = state.currentTab;
    
    switch (tab) {
      case 'merge':
        state.files.merge = [];
        updateMergeFileList();
        updateButtonState('merge-btn', false);
        resetUploadZone('merge-upload', true);
        break;
      case 'split':
        state.files.split = null;
        document.getElementById('split-pages').value = '';
        updateButtonState('split-btn', false);
        resetUploadZone('split-upload');
        break;
      case 'compress':
        state.files.compress = null;
        document.getElementById('compress-stats').style.display = 'none';
        updateButtonState('compress-btn', false);
        resetUploadZone('compress-upload');
        break;
      case 'convert':
        state.files.convert = null;
        updateButtonState('convert-btn', false);
        resetUploadZone('convert-upload');
        break;
    }
  }

  function resetUploadZone(zoneId, multiple = false) {
    const zone = document.getElementById(zoneId);
    const inputId = zoneId.replace('-upload', '-input');
    
    zone.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="17 8 12 3 7 8"></polyline>
        <line x1="12" y1="3" x2="12" y2="15"></line>
      </svg>
      <p>拖拽PDF文件到这里，或点击上传</p>
      <p class="upload-hint">${multiple ? '支持批量上传，最多20个文件' : '支持单个PDF文件'}</p>
      <input type="file" id="${inputId}" accept=".pdf" ${multiple ? 'multiple' : ''}>
    `;
    
    // 重新绑定事件
    setupUploads();
  }

  // 辅助函数
  function updateButtonState(btnId, enabled) {
    const btn = document.getElementById(btnId);
    if (btn) btn.disabled = !enabled;
  }

  function setProcessing(btnId, processing) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    
    const text = btn.querySelector('.btn-text');
    const loading = btn.querySelector('.btn-loading');
    
    btn.disabled = processing;
    text.style.display = processing ? 'none' : 'inline';
    loading.style.display = processing ? 'inline-flex' : 'none';
    
    state.isProcessing = processing;
  }

  function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function showToast(message) {
    // 简单的提示实现
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--gray-900);
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 0.95rem;
      z-index: 10000;
      animation: fadeInDown 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'fadeOutUp 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // 启动
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeInDown {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }
  
  @keyframes fadeOutUp {
    from {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    to {
      opacity: 0;
      transform: translateX(-50%) translateY(-20px);
    }
  }
`;
document.head.appendChild(style);
