# 🔍 关键词研究工具 - Keyword Research Tool

一个功能完整的关键词研究工具 MVP，帮助用户分析关键词数据、生成长尾词、评估竞争难度。

## 🚀 功能特性

- **关键词搜索量估算** - 模拟真实搜索量数据
- **长尾关键词生成** - 自动生成20+个长尾词建议
- **关键词难度评分** - 0-100分难度评估
- **竞争对手分析** - 展示排名竞争对手数据
- **批量分析** - 支持同时分析多个关键词
- **趋势图表** - 可视化12个月搜索趋势

## 📦 技术栈

- **后端**: Node.js + Express
- **前端**: HTML5 + CSS3 + JavaScript
- **图表**: Chart.js
- **端口**: 3502

## 🛠️ 安装与运行

```bash
# 安装依赖
npm install

# 启动服务器
npm start

# 开发模式（热重载）
npm run dev
```

## 📡 API 接口

### 1. 关键词综合分析
```
GET /api/analyze?keyword={keyword}
```

返回完整的分析数据，包括搜索量、难度、长尾词、竞争对手等。

### 2. 批量分析
```
POST /api/batch-analyze
Content-Type: application/json

{
  "keywords": ["keyword1", "keyword2", "keyword3"]
}
```

### 3. 长尾关键词生成
```
GET /api/long-tail?keyword={keyword}
```

### 4. 竞争对手分析
```
GET /api/competitors?keyword={keyword}
```

## 📁 项目结构

```
02-keyword-research/
├── server.js              # 主服务器文件
├── package.json           # 项目配置
├── public/                # 静态文件
│   ├── index.html         # 主页面
│   ├── style.css          # 样式文件
│   └── app.js             # 前端逻辑
└── README.md              # 说明文档
```

## 🌐 访问地址

启动后访问: http://localhost:3502

## 📊 数据说明

所有数据均为模拟生成，用于演示功能。在实际生产环境中，可以替换为：
- Google Keyword Planner API
- SEMrush API
- Ahrefs API
- Moz API

## 📝 License

MIT
