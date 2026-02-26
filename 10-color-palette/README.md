# ColorCraft - 配色方案生成器

一个专为设计师打造的配色方案生成器 MVP。

## 🎨 功能特性

- **随机生成配色方案** - 基于色彩理论的智能生成算法
- **从图片提取配色** - 上传图片自动提取主色调
- **渐变色生成器** - 自定义起点终点，生成精美渐变
- **色彩理论工具** - 互补色、三角色、类似色、分裂互补、四角色
- **导出功能** - 支持 CSS、SCSS、JSON、Tailwind 格式
- **保存配色** - 本地存储管理配色方案

## 🚀 快速启动

```bash
# 安装依赖
npm install

# 启动服务器
npm start

# 开发模式
npm run dev
```

访问 http://localhost:3510

## 🛠️ 技术栈

- **后端**: Express.js
- **前端**: Vanilla JavaScript + CSS3
- **颜色处理**: 自研颜色算法 + quantize
- **图片处理**: sharp / get-pixels

## 📁 项目结构

```
10-color-palette/
├── server.js          # Express 服务器
├── package.json       # 项目配置
├── public/
│   ├── index.html     # 主页面
│   ├── css/
│   │   └── style.css  # 样式
│   └── js/
│       └── app.js     # 前端逻辑
└── uploads/           # 临时上传目录
```

## 💰 变现方案

- **Google AdSense** - 页面内嵌广告位
- **Pro 订阅** - $9.9/月，解锁高级功能

## 📡 API 接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/palette/random` | GET | 随机生成配色 |
| `/api/color-theory/:type` | GET | 色彩理论计算 |
| `/api/gradient` | GET | 生成渐变色 |
| `/api/extract-colors` | POST | 图片提取颜色 |
| `/api/export` | POST | 导出配色 |

## 🔮 Pro 功能 (计划中)

- 无限配色保存
- 高级色彩分析
- 品牌色彩管理
- 团队协作功能
- 去除广告

---

Made with ❤️ for designers
