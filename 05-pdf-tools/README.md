# PDF工具套件

一个功能强大的在线PDF处理工具网站，支持PDF合并、拆分、压缩和转换功能。

## 功能特性

- 📄 **PDF合并** - 将多个PDF文件合并为一个
- ✂️ **PDF拆分** - 按页码范围提取PDF页面
- 🗜️ **PDF压缩** - 减小PDF文件大小
- 🖼️ **PDF转图片** - 将PDF页面转换为PNG/JPG

## 技术栈

- **前端**: HTML5, CSS3, JavaScript (原生)
- **后端**: Node.js, Express
- **PDF处理**: pdf-lib, pdf2pic
- **文件上传**: Multer

## 安装运行

```bash
# 安装依赖
npm install

# 启动服务器
npm start

# 开发模式（自动重启）
npm run dev
```

访问 http://localhost:3505

## 项目结构

```
05-pdf-tools/
├── server.js          # Express服务器
├── package.json       # 项目配置
├── public/
│   ├── index.html     # 主页面
│   ├── css/
│   │   └── style.css  # 样式文件
│   └── js/
│       └── app.js     # 前端脚本
├── uploads/           # 上传文件临时目录
└── outputs/           # 输出文件目录
```

## 变现功能

- **Google AdSense** - 页面内嵌广告位
- **订阅系统** - 专业版解锁批量处理和高分辨率转换

## API接口

| 接口 | 方法 | 描述 |
|------|------|------|
| /api/merge | POST | 合并PDF |
| /api/split | POST | 拆分PDF |
| /api/compress | POST | 压缩PDF |
| /api/convert-to-images | POST | PDF转图片 |
| /download/:filename | GET | 下载文件 |

## 配置说明

编辑 `public/index.html` 中的 Google AdSense 配置：

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-您的ID"
```

## 许可证

MIT License
