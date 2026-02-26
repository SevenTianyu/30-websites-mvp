# QR码生成器

免费在线二维码生成工具，支持多种类型的二维码生成。

## 功能特性

- 🆓 **完全免费** - 基础功能永久免费使用
- 📱 **多种类型** - URL、文本、WiFi、名片(vCard)
- 🎨 **自定义样式** - 颜色、尺寸、容错级别
- 💾 **下载格式** - PNG、SVG
- 🔄 **动态二维码** - 专业版可修改内容和追踪统计

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 生产环境
npm start
```

访问 http://localhost:3508

## API接口

### 生成URL二维码
```http
POST /api/qr/url
Content-Type: application/json

{
  "url": "https://example.com",
  "options": {
    "width": 300,
    "colorDark": "#000000",
    "colorLight": "#ffffff"
  }
}
```

### 生成文本二维码
```http
POST /api/qr/text
Content-Type: application/json

{
  "text": "Hello World",
  "options": { ... }
}
```

### 生成WiFi二维码
```http
POST /api/qr/wifi
Content-Type: application/json

{
  "ssid": "MyWiFi",
  "password": "password123",
  "encryption": "WPA",
  "hidden": false
}
```

### 生成名片二维码
```http
POST /api/qr/vcard
Content-Type: application/json

{
  "firstName": "三",
  "lastName": "张",
  "phone": "+86 138 0000 0000",
  "email": "zhangsan@example.com",
  "company": "示例公司"
}
```

## 配置

### Google AdSense
编辑 `public/index.html` 替换以下占位符：
- `YOUR_ADSENSE_ID` - 您的AdSense发布者ID
- `YOUR_AD_SLOT_TOP` - 顶部广告位ID
- `YOUR_AD_SLOT_BOTTOM` - 底部广告位ID

## 技术栈

- **前端**: 原生HTML/CSS/JS
- **后端**: Node.js + Express
- **二维码**: node-qrcode
- **端口**: 3508

## 定价方案

| 功能 | 免费版 | 专业版 | 企业版 |
|-----|-------|-------|-------|
| 静态二维码 | ✓ | ✓ | ✓ |
| 动态二维码 | ✗ | ✓ | ✓ |
| 扫描统计 | ✗ | ✓ | ✓ |
| API访问 | ✗ | ✗ | ✓ |
| 价格 | ¥0 | ¥29/月 | ¥99/月 |

## 许可证

MIT