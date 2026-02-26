# 🎨 AI 图片生成器 MVP

一个简洁优雅的 AI 图片生成器，支持文本生成图片、多种风格选择、尺寸设置和历史记录功能。

## ✨ 功能特性

- 📝 **文本生成图片** - 输入描述，AI 生成对应图片
- 🎭 **8种图片风格** - 写实/动漫/油画/水彩/素描/数字艺术/3D渲染/像素艺术
- 📐 **4种图片尺寸** - 方形/竖屏/横屏/小图
- 📜 **历史记录** - 本地存储，支持点击重新查看
- 💾 **下载功能** - 一键下载生成的图片
- 🎨 **深色主题** - 现代化的渐变深色界面

## 🚀 快速启动

```bash
# 进入项目目录
cd D:\006Code\websites\03-ai-image-gen

# 启动服务器
node server.js
```

然后在浏览器中访问：http://localhost:3503

## 📁 项目结构

```
03-ai-image-gen/
├── index.html      # 主页面
├── styles.css      # 样式文件
├── app.js          # 前端应用逻辑
├── server.js       # Node.js 服务器
├── package.json    # 项目配置
└── README.md       # 说明文档
```

## 🔧 技术说明

### 图片生成方式

当前实现使用 **Pollinations.ai** 免费 API 进行图片生成：
- 无需 API Key
- 支持中文提示词
- 响应速度较快
- 可在 `app.js` 中 `CONFIG.USE_SIMULATION` 配置切换

### 接入真实 AI API

如需接入 OpenAI、Midjourney 等真实 API：

1. 在 `app.js` 中修改配置：
```javascript
const CONFIG = {
    USE_SIMULATION: false,
    API: {
        endpoint: 'https://api.openai.com/v1/images/generations',
        key: 'your-api-key',
        model: 'dall-e-3'
    }
};
```

2. 根据 API 文档调整 `callRealAPI` 函数

## 🎨 支持的图片风格

| 风格 | 说明 |
|------|------|
| 写实 | realistic photo, high quality, detailed |
| 动漫 | anime style, manga art, vibrant colors |
| 油画 | oil painting, classical art, textured |
| 水彩 | watercolor painting, soft colors |
| 素描 | pencil sketch, hand drawn, line art |
| 数字艺术 | digital art, concept art, artstation |
| 3D渲染 | 3d render, octane render, cgi |
| 像素艺术 | pixel art, 8-bit, retro game style |

## 💡 使用提示

1. **提示词技巧**：描述越详细，生成效果越好
2. **快捷键**：Ctrl + Enter 快速生成
3. **历史记录**：点击历史图片可恢复设置
4. **下载图片**：生成后点击下载按钮保存

## 📝 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🔒 隐私说明

- 历史记录仅保存在浏览器本地存储中
- 不会上传或分享您的提示词到任何第三方

## 📄 License

MIT
