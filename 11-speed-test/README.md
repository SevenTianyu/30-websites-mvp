# 🚀 网站速度测试工具

一个功能完整的网站性能测试工具，支持 Core Web Vitals 分析和优化建议。

## ✨ 功能特性

- **⚡ 网站加载速度测试** - 精确测量页面完全加载时间
- **📊 Core Web Vitals 分析** - FCP、LCP、DOMContentLoaded 等核心指标
- **📦 资源分析** - 详细统计 JS/CSS/图片/字体等资源大小
- **🔍 SEO 检测** - 检查 Meta、H1、Alt 标签等SEO要素
- **💡 智能优化建议** - 基于测试结果提供可执行的优化方案
- **📱 响应式设计** - 完美支持桌面和移动设备

## 🛠️ 技术栈

- **后端**: Node.js + Express + Puppeteer
- **前端**: 原生 HTML5 + CSS3 + JavaScript
- **性能采集**: Chrome DevTools Protocol

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动服务

```bash
npm start
```

开发模式（热重载）:
```bash
npm run dev
```

### 访问应用

打开浏览器访问: http://localhost:3511

## 📖 使用说明

1. 在输入框中输入要测试的网站URL
2. 点击"开始测试"按钮
3. 等待10-30秒获取完整报告
4. 查看各项性能指标和优化建议

## 📊 测试指标说明

| 指标 | 说明 | 良好标准 |
|------|------|---------|
| First Contentful Paint | 首次内容绘制时间 | < 1.8s |
| DOMContentLoaded | DOM内容加载完成 | < 2.5s |
| Load Complete | 页面完全加载 | < 3s |
| Total Page Size | 页面总大小 | < 2MB |

## 📝 优化建议分类

- **🔴 严重** - 必须立即修复的问题
- **🟡 警告** - 建议尽快优化的问题
- **🔵 提示** - 可选的改进建议

## 🔧 系统要求

- Node.js >= 16.0.0
- Chrome/Chromium 浏览器（Puppeteer会自动安装）
- 内存 >= 2GB（用于运行无头浏览器）

## 📄 许可证

MIT
