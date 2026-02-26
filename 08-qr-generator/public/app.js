// QR Code Generator App
class QRGeneratorApp {
  constructor() {
    this.currentType = 'url';
    this.currentQR = null;
    this.subscription = 'free'; // 'free', 'pro', 'enterprise'
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.loadState();
  }

  bindEvents() {
    // Type tabs
    document.querySelectorAll('.type-tab').forEach(tab => {
      tab.addEventListener('click', (e) => this.switchType(e.target.dataset.type));
    });

    // Generate button
    document.getElementById('generateBtn').addEventListener('click', () => this.generateQR());

    // Download buttons
    document.getElementById('downloadPng').addEventListener('click', () => this.downloadQR('png'));
    document.getElementById('downloadSvg').addEventListener('click', () => this.downloadQR('svg'));
    document.getElementById('shareBtn').addEventListener('click', () => this.shareQR());

    // Color pickers
    document.getElementById('qrColorDark').addEventListener('input', (e) => {
      e.target.nextElementSibling.textContent = e.target.value;
    });
    document.getElementById('qrColorLight').addEventListener('input', (e) => {
      e.target.nextElementSibling.textContent = e.target.value;
    });

    // Upgrade buttons
    document.getElementById('upgradeBtn').addEventListener('click', () => this.showUpgradeModal());
    document.getElementById('subscribeBtn').addEventListener('click', () => this.showUpgradeModal());
    document.getElementById('contactBtn').addEventListener('click', () => this.showContactModal());

    // Dynamic QR checkbox (premium)
    document.getElementById('dynamicQr').addEventListener('click', (e) => {
      if (this.subscription === 'free') {
        e.preventDefault();
        this.showUpgradeModal();
      }
    });
  }

  switchType(type) {
    this.currentType = type;

    // Update tabs
    document.querySelectorAll('.type-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.type === type);
    });

    // Update forms
    document.querySelectorAll('.form-section').forEach(form => {
      form.classList.toggle('active', form.id === `${type}Form`);
    });

    // Reset preview
    this.resetPreview();
  }

  async generateQR() {
    const generateBtn = document.getElementById('generateBtn');
    generateBtn.disabled = true;
    generateBtn.innerHTML = `
      <svg class="spinner" viewBox="0 0 24 24" width="20" height="20">
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="60" stroke-linecap="round"/>
      </svg>
      生成中...
    `;

    try {
      const data = this.getFormData();
      const options = this.getStylingOptions();
      const isDynamic = document.getElementById('dynamicQr').checked;

      if (!this.validateForm(data)) {
        generateBtn.disabled = false;
        generateBtn.innerHTML = `
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7" rx="1"/>
            <rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/>
            <rect x="14" y="14" width="7" height="7" rx="1"/>
          </svg>
          生成二维码
        `;
        return;
      }

      let response;
      
      if (isDynamic && this.subscription !== 'free') {
        // Generate dynamic QR
        response = await fetch('/api/qr/dynamic', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'X-Subscription': this.subscription
          },
          body: JSON.stringify({
            type: this.currentType,
            content: data,
            options
          })
        });
      } else {
        // Generate static QR
        response = await fetch(`/api/qr/${this.currentType}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, options })
        });
      }

      const result = await response.json();

      if (!response.ok) {
        if (result.upgradeUrl) {
          this.showUpgradeModal();
          return;
        }
        throw new Error(result.error || '生成失败');
      }

      this.currentQR = result.data;
      this.displayQR(result.data);
      this.showToast('二维码生成成功！');

      // Save to history
      this.saveToHistory({
        type: this.currentType,
        data: data,
        options: options,
        result: result.data,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('生成二维码失败:', error);
      this.showToast(error.message || '生成二维码失败，请重试', 'error');
    } finally {
      generateBtn.disabled = false;
      generateBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
        生成二维码
      `;
    }
  }

  getFormData() {
    switch (this.currentType) {
      case 'url':
        return { url: document.getElementById('urlInput').value.trim() };
      
      case 'text':
        return { text: document.getElementById('textInput').value.trim() };
      
      case 'wifi':
        return {
          ssid: document.getElementById('wifiSsid').value.trim(),
          password: document.getElementById('wifiPassword').value,
          encryption: document.getElementById('wifiEncryption').value,
          hidden: document.getElementById('wifiHidden').checked
        };
      
      case 'vcard':
        return {
          firstName: document.getElementById('vcardFirstName').value.trim(),
          lastName: document.getElementById('vcardLastName').value.trim(),
          phone: document.getElementById('vcardPhone').value.trim(),
          email: document.getElementById('vcardEmail').value.trim(),
          company: document.getElementById('vcardCompany').value.trim(),
          title: document.getElementById('vcardTitle').value.trim(),
          website: document.getElementById('vcardWebsite').value.trim(),
          address: document.getElementById('vcardAddress').value.trim(),
          city: document.getElementById('vcardCity').value.trim(),
          country: document.getElementById('vcardCountry').value.trim()
        };
      
      default:
        return {};
    }
  }

  getStylingOptions() {
    return {
      width: parseInt(document.getElementById('qrSize').value),
      colorDark: document.getElementById('qrColorDark').value,
      colorLight: document.getElementById('qrColorLight').value,
      errorCorrectionLevel: document.getElementById('qrErrorLevel').value,
      type: 'png'
    };
  }

  validateForm(data) {
    switch (this.currentType) {
      case 'url':
        if (!data.url || !data.url.match(/^https?:\/\/.+/)) {
          this.showToast('请输入有效的URL地址', 'error');
          return false;
        }
        break;
      
      case 'text':
        if (!data.text) {
          this.showToast('请输入文本内容', 'error');
          return false;
        }
        if (data.text.length > 2000) {
          this.showToast('文本内容过长，最多2000字符', 'error');
          return false;
        }
        break;
      
      case 'wifi':
        if (!data.ssid) {
          this.showToast('请输入WiFi名称', 'error');
          return false;
        }
        break;
      
      case 'vcard':
        if (!data.firstName && !data.lastName && !data.phone && !data.email) {
          this.showToast('请至少填写姓名、电话或邮箱', 'error');
          return false;
        }
        break;
    }
    return true;
  }

  displayQR(dataUrl) {
    const preview = document.getElementById('qrPreview');
    const actions = document.getElementById('qrActions');

    preview.innerHTML = `<img src="${dataUrl}" alt="生成的二维码">`;
    actions.style.display = 'flex';
  }

  resetPreview() {
    const preview = document.getElementById('qrPreview');
    const actions = document.getElementById('qrActions');

    preview.innerHTML = `
      <div class="qr-placeholder">
        <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
        <p>点击"生成二维码"按钮</p>
      </div>
    `;
    actions.style.display = 'none';
    this.currentQR = null;
  }

  downloadQR(format) {
    if (!this.currentQR) return;

    const link = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 10);
    
    if (format === 'svg') {
      // For SVG, we'd need to fetch it separately
      this.showToast('SVG下载功能开发中...');
      return;
    }

    link.href = this.currentQR;
    link.download = `qrcode-${this.currentType}-${timestamp}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    this.showToast('二维码已下载');
  }

  async shareQR() {
    if (!this.currentQR) return;

    if (navigator.share) {
      try {
        // Convert data URL to blob
        const response = await fetch(this.currentQR);
        const blob = await response.blob();
        const file = new File([blob], 'qrcode.png', { type: 'image/png' });

        await navigator.share({
          title: '我的二维码',
          text: '使用QR码生成器创建',
          files: [file]
        });
      } catch (err) {
        // User cancelled or error
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(this.currentQR);
        this.showToast('二维码链接已复制到剪贴板');
      } catch (err) {
        this.showToast('无法分享，请尝试下载');
      }
    }
  }

  showUpgradeModal() {
    this.showToast('请升级至专业版以使用此功能');
    document.getElementById('pricing').scrollIntoView({ behavior: 'smooth' });
  }

  showContactModal() {
    this.showToast('请联系我们的销售团队：sales@example.com');
  }

  showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show';
    
    if (type === 'error') {
      toast.style.background = '#ef4444';
    } else {
      toast.style.background = '';
    }

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  saveToHistory(item) {
    try {
      let history = JSON.parse(localStorage.getItem('qrHistory') || '[]');
      history.unshift(item);
      // Keep only last 20 items
      history = history.slice(0, 20);
      localStorage.setItem('qrHistory', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  }

  loadState() {
    try {
      const saved = localStorage.getItem('qrGeneratorState');
      if (saved) {
        const state = JSON.parse(saved);
        // Restore preferences if needed
      }
    } catch (e) {
      console.error('Failed to load state:', e);
    }
  }

  saveState() {
    try {
      const state = {
        currentType: this.currentType,
        subscription: this.subscription
      };
      localStorage.setItem('qrGeneratorState', JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state:', e);
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new QRGeneratorApp();
  
  // Add spinner styles
  const style = document.createElement('style');
  style.textContent = `
    .spinner {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
});

// Service Worker registration for PWA (optional)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('SW registered'))
      .catch(err => console.log('SW registration failed'));
  });
}