// Color Palette Generator App
class ColorApp {
  constructor() {
    this.currentPalette = [];
    this.savedPalettes = JSON.parse(localStorage.getItem('savedPalettes') || '[]');
    this.init();
  }

  init() {
    this.bindEvents();
    this.generateRandomPalette();
    this.renderSavedPalettes();
    this.loadTheoryColors('complementary');
    this.updateGradient();
  }

  bindEvents() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        e.target.classList.add('active');
      });
    });

    // Quick generate
    document.getElementById('quickGenerate').addEventListener('click', () => {
      this.generateRandomPalette();
      document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
    });

    // Generate button
    document.getElementById('generateBtn').addEventListener('click', () => {
      this.generateRandomPalette();
    });

    // Palette size change
    document.getElementById('paletteSize').addEventListener('change', () => {
      this.generateRandomPalette();
    });

    // Save palette
    document.getElementById('savePalette').addEventListener('click', () => {
      this.saveCurrentPalette();
    });

    // Export palette
    document.getElementById('exportPalette').addEventListener('click', () => {
      this.showExportModal();
    });

    // Copy palette link
    document.getElementById('copyPalette').addEventListener('click', () => {
      this.copyPaletteLink();
    });

    // Upload area
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('imageInput');

    uploadArea.addEventListener('click', () => imageInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        this.handleImageUpload(files[0]);
      }
    });

    imageInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        this.handleImageUpload(e.target.files[0]);
      }
    });

    // Gradient controls
    document.getElementById('gradientStart').addEventListener('input', (e) => {
      document.getElementById('gradientStartHex').value = e.target.value;
      this.updateGradient();
    });

    document.getElementById('gradientStartHex').addEventListener('change', (e) => {
      document.getElementById('gradientStart').value = e.target.value;
      this.updateGradient();
    });

    document.getElementById('gradientEnd').addEventListener('input', (e) => {
      document.getElementById('gradientEndHex').value = e.target.value;
      this.updateGradient();
    });

    document.getElementById('gradientEndHex').addEventListener('change', (e) => {
      document.getElementById('gradientEnd').value = e.target.value;
      this.updateGradient();
    });

    document.getElementById('gradientSteps').addEventListener('input', (e) => {
      document.getElementById('gradientStepsValue').textContent = e.target.value;
      this.updateGradient();
    });

    document.getElementById('copyGradientCss').addEventListener('click', () => {
      this.copyToClipboard(document.querySelector('.gradient-css code').textContent);
    });

    // Theory controls
    document.getElementById('theoryBaseColor').addEventListener('input', (e) => {
      document.getElementById('theoryBaseHex').value = e.target.value;
      this.loadTheoryColors(document.querySelector('.theory-tab.active').dataset.theory);
    });

    document.getElementById('theoryBaseHex').addEventListener('change', (e) => {
      document.getElementById('theoryBaseColor').value = e.target.value;
      this.loadTheoryColors(document.querySelector('.theory-tab.active').dataset.theory);
    });

    document.querySelectorAll('.theory-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.theory-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.loadTheoryColors(tab.dataset.theory);
        this.updateTheoryDescription(tab.dataset.theory);
      });
    });

    // Clear saved
    document.getElementById('clearSaved').addEventListener('click', () => {
      this.savedPalettes = [];
      localStorage.removeItem('savedPalettes');
      this.renderSavedPalettes();
      this.showToast('已清空保存的配色', 'success');
    });

    // Modal
    document.querySelector('.modal-close').addEventListener('click', () => {
      this.hideExportModal();
    });

    document.querySelector('.modal-overlay').addEventListener('click', () => {
      this.hideExportModal();
    });

    document.querySelectorAll('.export-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.export-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.updateExportCode(tab.dataset.format);
      });
    });

    document.getElementById('copyExport').addEventListener('click', () => {
      const code = document.querySelector('.export-code code').textContent;
      this.copyToClipboard(code);
    });

    // Pro button
    document.getElementById('proBtn').addEventListener('click', () => {
      this.showToast('Pro 功能即将上线，敬请期待！', 'success');
    });
  }

  // Generate random palette
  async generateRandomPalette() {
    const count = parseInt(document.getElementById('paletteSize').value) || 5;
    
    try {
      const response = await fetch(`/api/palette/random?count=${count}`);
      const data = await response.json();
      this.currentPalette = data.palette;
      this.renderPalette(this.currentPalette);
    } catch (error) {
      // Fallback: generate client-side
      this.currentPalette = this.generateClientSidePalette(count);
      this.renderPalette(this.currentPalette);
    }
  }

  generateClientSidePalette(count) {
    const palette = [];
    const baseHue = Math.random() * 360;
    
    for (let i = 0; i < count; i++) {
      const hue = (baseHue + (i * (360 / count))) % 360;
      const sat = 50 + Math.random() * 40;
      const light = 40 + Math.random() * 40;
      const rgb = this.hslToRgb(hue, sat, light);
      palette.push({
        hex: this.rgbToHex(rgb.r, rgb.g, rgb.b),
        rgb: rgb,
        hsl: { h: Math.round(hue), s: Math.round(sat), l: Math.round(light) }
      });
    }
    return palette;
  }

  renderPalette(palette) {
    const container = document.getElementById('paletteDisplay');
    container.innerHTML = palette.map((color, index) => `
      <div class="palette-color" style="background-color: ${color.hex}" data-index="${index}"
           title="点击复制 ${color.hex}"
           onclick="app.copyColor('${color.hex}')">
        <div class="palette-color-info">
          <div class="palette-hex">${color.hex}</div>
          <div class="palette-rgb">RGB(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})</div>
        </div>
      </div>
    `).join('');
  }

  // Handle image upload
  async handleImageUpload(file) {
    if (file.size > 5 * 1024 * 1024) {
      this.showToast('图片大小不能超过 5MB', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      this.showToast('正在提取颜色...', 'success');
      
      const response = await fetch('/api/extract-colors?count=5', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      // Show preview
      const reader = new FileReader();
      reader.onload = (e) => {
        document.getElementById('previewImage').src = e.target.result;
      };
      reader.readAsDataURL(file);

      // Render extracted colors
      const container = document.getElementById('extractedColors');
      container.innerHTML = data.palette.map(color => `
        <div class="extracted-color" style="background-color: ${color.hex}"
             onclick="app.copyColor('${color.hex}')"
             title="点击复制 ${color.hex}">
          <div class="extracted-color-hex">${color.hex}</div>
        </div>
      `).join('');

      document.getElementById('extractedPalette').style.display = 'grid';
      this.showToast('颜色提取完成！', 'success');
    } catch (error) {
      // Fallback: generate random palette
      const fallbackPalette = this.generateClientSidePalette(5);
      const container = document.getElementById('extractedColors');
      container.innerHTML = fallbackPalette.map(color => `
        <div class="extracted-color" style="background-color: ${color.hex}"
             onclick="app.copyColor('${color.hex}')">
          <div class="extracted-color-hex">${color.hex}</div>
        </div>
      `).join('');
      document.getElementById('extractedPalette').style.display = 'grid';
      this.showToast('使用示例颜色', 'success');
    }
  }

  // Update gradient
  updateGradient() {
    const start = document.getElementById('gradientStart').value;
    const end = document.getElementById('gradientEnd').value;
    const steps = parseInt(document.getElementById('gradientSteps').value);

    const gradient = this.generateGradient(start, end, steps);
    
    const container = document.getElementById('gradientPreview');
    container.innerHTML = gradient.map(color => `
      <div class="gradient-step" style="background-color: ${color}"
           onclick="app.copyColor('${color}')"
           title="点击复制 ${color}">
        ${color}
      </div>
    `).join('');

    // Update CSS code
    const cssCode = `background: linear-gradient(135deg, ${start} 0%, ${end} 100%);`;
    document.querySelector('.gradient-css code').textContent = cssCode;
  }

  generateGradient(startHex, endHex, steps) {
    const startRgb = this.hexToRgb(startHex);
    const endRgb = this.hexToRgb(endHex);
    const gradient = [];
    
    for (let i = 0; i < steps; i++) {
      const ratio = i / (steps - 1);
      const r = Math.round(startRgb.r + (endRgb.r - startRgb.r) * ratio);
      const g = Math.round(startRgb.g + (endRgb.g - startRgb.g) * ratio);
      const b = Math.round(startRgb.b + (endRgb.b - startRgb.b) * ratio);
      gradient.push(this.rgbToHex(r, g, b));
    }
    
    return gradient;
  }

  // Load theory colors
  async loadTheoryColors(type) {
    const baseColor = document.getElementById('theoryBaseColor').value;
    
    try {
      const response = await fetch(`/api/color-theory/${type}?color=${encodeURIComponent(baseColor)}`);
      const data = await response.json();
      this.renderTheoryColors(data.colors);
    } catch (error) {
      // Fallback: calculate client-side
      const colors = this.calculateTheoryColors(type, baseColor);
      this.renderTheoryColors(colors);
    }
  }

  calculateTheoryColors(type, hex) {
    const rgb = this.hexToRgb(hex);
    const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
    
    switch (type) {
      case 'complementary':
        return [
          { hex, name: 'Base' },
          { hex: this.hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l), name: 'Complementary' }
        ];
      case 'triadic':
        return [
          { hex, name: 'Base' },
          { hex: this.hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l), name: 'Triadic 1' },
          { hex: this.hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l), name: 'Triadic 2' }
        ];
      case 'analogous':
        return [
          { hex: this.hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l), name: 'Analogous -' },
          { hex, name: 'Base' },
          { hex: this.hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l), name: 'Analogous +' }
        ];
      case 'split-complementary':
        return [
          { hex, name: 'Base' },
          { hex: this.hslToHex((hsl.h + 150) % 360, hsl.s, hsl.l), name: 'Split 1' },
          { hex: this.hslToHex((hsl.h + 210) % 360, hsl.s, hsl.l), name: 'Split 2' }
        ];
      case 'tetradic':
        return [
          { hex, name: 'Base' },
          { hex: this.hslToHex((hsl.h + 90) % 360, hsl.s, hsl.l), name: 'Tetradic 1' },
          { hex: this.hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l), name: 'Tetradic 2' },
          { hex: this.hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l), name: 'Tetradic 3' }
        ];
      default:
        return [{ hex, name: 'Base' }];
    }
  }

  renderTheoryColors(colors) {
    const container = document.getElementById('theoryResult');
    container.innerHTML = colors.map(color => `
      <div class="theory-color" style="background-color: ${color.hex}"
           onclick="app.copyColor('${color.hex}')"
           title="点击复制 ${color.hex}">
        <div class="theory-color-name">${color.name}</div>
        <div class="theory-color-hex">${color.hex}</div>
      </div>
    `).join('');
  }

  updateTheoryDescription(type) {
    const descriptions = {
      complementary: {
        title: '互补色 (Complementary)',
        desc: '色轮上相对的两种颜色，产生强烈的对比效果，适合突出重点。'
      },
      triadic: {
        title: '三角色 (Triadic)',
        desc: '色轮上均匀分布的三种颜色，平衡而丰富，适合活泼的设计。'
      },
      analogous: {
        title: '类似色 (Analogous)',
        desc: '色轮上相邻的颜色，和谐统一，适合创造柔和的视觉效果。'
      },
      'split-complementary': {
        title: '分裂互补 (Split Complementary)',
        desc: '一种颜色与其互补色两侧的颜色组合，对比强烈但更加和谐。'
      },
      tetradic: {
        title: '四角色 (Tetradic)',
        desc: '色轮上形成矩形的四种颜色，丰富多彩，适合复杂的设计。'
      }
    };

    const desc = descriptions[type];
    document.getElementById('theoryDescription').innerHTML = `
      <h4>${desc.title}</h4>
      <p>${desc.desc}</p>
    `;
  }

  // Save palette
  saveCurrentPalette() {
    if (this.currentPalette.length === 0) return;

    const paletteData = {
      id: Date.now(),
      colors: this.currentPalette,
      date: new Date().toLocaleString('zh-CN')
    };

    this.savedPalettes.unshift(paletteData);
    localStorage.setItem('savedPalettes', JSON.stringify(this.savedPalettes));
    
    this.renderSavedPalettes();
    this.showToast('配色已保存！', 'success');
  }

  renderSavedPalettes() {
    const container = document.getElementById('savedPalettes');
    
    if (this.savedPalettes.length === 0) {
      container.innerHTML = '<p class="empty-state">暂无保存的配色方案</p>';
      return;
    }

    container.innerHTML = this.savedPalettes.map(palette => `
      <div class="saved-palette">
        <div class="saved-palette-colors">
          ${palette.colors.map(c => `
            <div class="saved-palette-color" style="background-color: ${c.hex}"
                 onclick="app.copyColor('${c.hex}')"
                 title="${c.hex}"></div>
          `).join('')}
        </div>
        <div class="saved-palette-info">
          <span class="saved-palette-date">${palette.date}</span>
          <div class="saved-palette-actions">
            <button class="saved-palette-btn" onclick="app.loadPalette(${palette.id})"
                    title="加载此配色">📂</button>
            <button class="saved-palette-btn" onclick="app.deletePalette(${palette.id})"
                    title="删除">🗑️</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  loadPalette(id) {
    const palette = this.savedPalettes.find(p => p.id === id);
    if (palette) {
      this.currentPalette = palette.colors;
      this.renderPalette(this.currentPalette);
      document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
      this.showToast('配色已加载', 'success');
    }
  }

  deletePalette(id) {
    this.savedPalettes = this.savedPalettes.filter(p => p.id !== id);
    localStorage.setItem('savedPalettes', JSON.stringify(this.savedPalettes));
    this.renderSavedPalettes();
    this.showToast('配色已删除', 'success');
  }

  // Export modal
  showExportModal() {
    if (this.currentPalette.length === 0) {
      this.showToast('请先生成配色方案', 'error');
      return;
    }
    document.getElementById('exportModal').classList.add('active');
    this.updateExportCode('css');
  }

  hideExportModal() {
    document.getElementById('exportModal').classList.remove('active');
  }

  async updateExportCode(format) {
    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ palette: this.currentPalette, format })
      });
      const data = await response.json();
      document.querySelector('.export-code code').textContent = data.output;
    } catch (error) {
      // Fallback
      let output;
      switch (format) {
        case 'css':
          output = ':root {\n' + this.currentPalette.map((c, i) => 
            `  --color-${i + 1}: ${c.hex};`
          ).join('\n') + '\n}';
          break;
        case 'scss':
          output = this.currentPalette.map((c, i) => 
            `$color-${i + 1}: ${c.hex};`
          ).join('\n');
          break;
        case 'json':
          output = JSON.stringify(this.currentPalette, null, 2);
          break;
        case 'tailwind':
          output = 'colors: {\n' + this.currentPalette.map((c, i) => 
            `    'brand-${i + 1}': '${c.hex}',`
          ).join('\n') + '\n  }';
          break;
      }
      document.querySelector('.export-code code').textContent = output;
    }
  }

  // Copy palette link
  copyPaletteLink() {
    if (this.currentPalette.length === 0) {
      this.showToast('请先生成配色方案', 'error');
      return;
    }
    
    const colors = this.currentPalette.map(c => c.hex.replace('#', '')).join('-');
    const url = `${window.location.origin}?palette=${colors}`;
    this.copyToClipboard(url);
  }

  // Copy to clipboard
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      this.showToast(`已复制: ${text}`, 'success');
    } catch (err) {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      this.showToast(`已复制: ${text}`, 'success');
    }
  }

  copyColor(hex) {
    this.copyToClipboard(hex);
  }

  // Toast notification
  showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // Color utilities
  rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
      const hex = Math.round(x).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  }

  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 102, g: 126, b: 234 };
  }

  rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  hslToRgb(h, s, l) {
    h /= 360; s /= 100; l /= 100;
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  }

  hslToHex(h, s, l) {
    const rgb = this.hslToRgb(h, s, l);
    return this.rgbToHex(rgb.r, rgb.g, rgb.b);
  }
}

// Initialize app
const app = new ColorApp();

// Check for shared palette in URL
window.addEventListener('load', () => {
  const params = new URLSearchParams(window.location.search);
  const paletteParam = params.get('palette');
  if (paletteParam) {
    const colors = paletteParam.split('-').map(hex => {
      const fullHex = '#' + hex;
      const rgb = app.hexToRgb(fullHex);
      return { hex: fullHex, rgb };
    });
    app.currentPalette = colors;
    app.renderPalette(colors);
  }
});
