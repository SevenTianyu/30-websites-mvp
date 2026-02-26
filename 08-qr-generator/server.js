const express = require('express');
const QRCode = require('qrcode');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3508;

// 确保临时目录存在
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// 存储动态二维码数据（生产环境应使用数据库）
const dynamicQRStore = new Map();
const qrStats = new Map();

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// 清理过期临时文件（每天）
setInterval(() => {
  const now = Date.now();
  fs.readdir(tempDir, (err, files) => {
    if (err) return;
    files.forEach(file => {
      const filePath = path.join(tempDir, file);
      fs.stat(filePath, (err, stats) => {
        if (err) return;
        if (now - stats.mtime.getTime() > 24 * 60 * 60 * 1000) {
          fs.unlink(filePath, () => {});
        }
      });
    });
  });
}, 60 * 60 * 1000);

// ========== 二维码生成辅助函数 ==========

// 生成WiFi二维码内容
function generateWiFiString({ ssid, password, encryption = 'WPA', hidden = false }) {
  return `WIFI:S:${ssid};T:${encryption};P:${password};H:${hidden ? 'true' : 'false'};;`;
}

// 生成vCard名片内容
function generateVCardString({ 
  firstName, lastName, phone, email, company, title, 
  website, address, city, country 
}) {
  let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
  if (firstName || lastName) {
    vcard += `N:${lastName || ''};${firstName || ''};;;\n`;
    vcard += `FN:${firstName || ''} ${lastName || ''}\n`;
  }
  if (phone) vcard += `TEL:${phone}\n`;
  if (email) vcard += `EMAIL:${email}\n`;
  if (company) vcard += `ORG:${company}\n`;
  if (title) vcard += `TITLE:${title}\n`;
  if (website) vcard += `URL:${website}\n`;
  if (address) {
    vcard += `ADR:;;${address};${city || ''};;${country || ''}\n`;
  }
  vcard += 'END:VCARD';
  return vcard;
}

// 通用二维码生成
async function generateQR(data, options = {}) {
  const {
    width = 300,
    margin = 2,
    colorDark = '#000000',
    colorLight = '#ffffff',
    errorCorrectionLevel = 'M',
    type = 'png'
  } = options;

  const qrOptions = {
    width,
    margin,
    color: {
      dark: colorDark,
      light: colorLight
    },
    errorCorrectionLevel,
    type
  };

  if (type === 'svg') {
    return await QRCode.toString(data, qrOptions);
  }
  return await QRCode.toDataURL(data, qrOptions);
}

// ========== API路由 ==========

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 生成URL二维码
app.post('/api/qr/url', async (req, res) => {
  try {
    const { url, options = {} } = req.body;
    
    if (!url || !url.match(/^https?:\/\/.+/)) {
      return res.status(400).json({ error: '请输入有效的URL' });
    }

    const qrData = await generateQR(url, options);
    
    res.json({
      success: true,
      data: qrData,
      type: options.type || 'png'
    });
  } catch (error) {
    console.error('生成URL二维码失败:', error);
    res.status(500).json({ error: '生成二维码失败' });
  }
});

// 生成文本二维码
app.post('/api/qr/text', async (req, res) => {
  try {
    const { text, options = {} } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: '文本内容不能为空' });
    }

    if (text.length > 2000) {
      return res.status(400).json({ error: '文本内容过长，最多2000字符' });
    }

    const qrData = await generateQR(text, options);
    
    res.json({
      success: true,
      data: qrData,
      type: options.type || 'png'
    });
  } catch (error) {
    console.error('生成文本二维码失败:', error);
    res.status(500).json({ error: '生成二维码失败' });
  }
});

// 生成WiFi二维码
app.post('/api/qr/wifi', async (req, res) => {
  try {
    const { ssid, password, encryption = 'WPA', hidden = false, options = {} } = req.body;
    
    if (!ssid) {
      return res.status(400).json({ error: 'WiFi名称(SSID)不能为空' });
    }

    const wifiString = generateWiFiString({ ssid, password, encryption, hidden });
    const qrData = await generateQR(wifiString, options);
    
    res.json({
      success: true,
      data: qrData,
      type: options.type || 'png',
      wifiString
    });
  } catch (error) {
    console.error('生成WiFi二维码失败:', error);
    res.status(500).json({ error: '生成二维码失败' });
  }
});

// 生成名片二维码
app.post('/api/qr/vcard', async (req, res) => {
  try {
    const { firstName, lastName, phone, email, company, title, 
            website, address, city, country, options = {} } = req.body;
    
    if (!firstName && !lastName && !phone && !email) {
      return res.status(400).json({ error: '请至少填写姓名、电话或邮箱' });
    }

    const vcardString = generateVCardString({
      firstName, lastName, phone, email, company, title,
      website, address, city, country
    });
    
    const qrData = await generateQR(vcardString, { ...options, errorCorrectionLevel: 'H' });
    
    res.json({
      success: true,
      data: qrData,
      type: options.type || 'png',
      vcard: vcardString
    });
  } catch (error) {
    console.error('生成名片二维码失败:', error);
    res.status(500).json({ error: '生成二维码失败' });
  }
});

// 创建动态二维码（需要订阅）
app.post('/api/qr/dynamic', async (req, res) => {
  try {
    const { type, content, redirectUrl, options = {} } = req.body;
    const subscription = req.headers['x-subscription'] || 'free';
    
    // 检查订阅权限
    if (subscription === 'free') {
      return res.status(403).json({ 
        error: '动态二维码需要订阅',
        upgradeUrl: '/#pricing'
      });
    }

    const id = uuidv4();
    const shortId = id.substring(0, 8);
    
    dynamicQRStore.set(shortId, {
      id,
      shortId,
      type,
      content,
      redirectUrl,
      createdAt: new Date(),
      updatedAt: new Date(),
      scanCount: 0
    });

    qrStats.set(shortId, []);

    const dynamicUrl = `${req.protocol}://${req.get('host')}/d/${shortId}`;
    const qrData = await generateQR(dynamicUrl, options);
    
    res.json({
      success: true,
      data: qrData,
      shortId,
      dynamicUrl,
      manageUrl: `/manage/${shortId}`
    });
  } catch (error) {
    console.error('生成动态二维码失败:', error);
    res.status(500).json({ error: '生成二维码失败' });
  }
});

// 动态二维码跳转
app.get('/d/:shortId', (req, res) => {
  const { shortId } = req.params;
  const qrData = dynamicQRStore.get(shortId);
  
  if (!qrData) {
    return res.status(404).json({ error: '二维码不存在或已过期' });
  }

  // 记录扫描统计
  qrData.scanCount++;
  const stats = qrStats.get(shortId) || [];
  stats.push({
    timestamp: new Date(),
    ip: req.ip,
    userAgent: req.get('user-agent')
  });
  qrStats.set(shortId, stats);

  // 根据类型跳转
  if (qrData.redirectUrl) {
    return res.redirect(qrData.redirectUrl);
  }
  
  if (qrData.type === 'url') {
    return res.redirect(qrData.content);
  }

  // 其他类型显示内容页
  res.json({
    type: qrData.type,
    content: qrData.content
  });
});

// 获取二维码统计（需要订阅）
app.get('/api/stats/:shortId', (req, res) => {
  const { shortId } = req.params;
  const subscription = req.headers['x-subscription'] || 'free';
  
  if (subscription === 'free') {
    return res.status(403).json({ 
      error: '统计功能需要订阅',
      upgradeUrl: '/#pricing'
    });
  }

  const qrData = dynamicQRStore.get(shortId);
  const stats = qrStats.get(shortId);
  
  if (!qrData) {
    return res.status(404).json({ error: '二维码不存在' });
  }

  // 计算统计数据
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const scansToday = stats.filter(s => new Date(s.timestamp) >= today).length;
  
  res.json({
    shortId,
    totalScans: qrData.scanCount,
    scansToday,
    createdAt: qrData.createdAt,
    lastScan: stats.length > 0 ? stats[stats.length - 1].timestamp : null,
    recentScans: stats.slice(-50) // 最近50次扫描
  });
});

// 更新动态二维码内容（需要订阅）
app.put('/api/qr/dynamic/:shortId', (req, res) => {
  const { shortId } = req.params;
  const { content, redirectUrl } = req.body;
  const subscription = req.headers['x-subscription'] || 'free';
  
  if (subscription === 'free') {
    return res.status(403).json({ 
      error: '更新功能需要订阅',
      upgradeUrl: '/#pricing'
    });
  }

  const qrData = dynamicQRStore.get(shortId);
  
  if (!qrData) {
    return res.status(404).json({ error: '二维码不存在' });
  }

  if (content) qrData.content = content;
  if (redirectUrl) qrData.redirectUrl = redirectUrl;
  qrData.updatedAt = new Date();

  res.json({
    success: true,
    message: '二维码内容已更新',
    updatedAt: qrData.updatedAt
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 二维码生成器服务器运行在端口 ${PORT}`);
  console.log(`📱 访问 http://localhost:${PORT} 开始使用`);
});

module.exports = app;