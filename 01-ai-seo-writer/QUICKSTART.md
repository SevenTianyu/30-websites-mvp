# AI SEO Writer - 快速开始指南

## 🚀 立即启动（演示模式）

不需要任何配置，直接运行：

```bash
npm install
npm start
```

访问 http://localhost:3000 即可使用。

**注意**：演示模式下会生成模拟内容。要获得真实的AI生成内容，请按下面的步骤配置AI API。

---

## 🔧 配置 AI API（推荐）

### 方式一：OpenAI (GPT)

1. 访问 https://platform.openai.com/api-keys
2. 创建 API Key
3. 复制 `.env.example` 为 `.env`
4. 填入配置：

```env
AI_API_KEY=sk-your-openai-api-key
AI_PROVIDER=openai
AI_MODEL=gpt-3.5-turbo
```

### 方式二：Kimi (Moonshot)

1. 访问 https://platform.moonshot.cn/
2. 创建 API Key
3. 配置：

```env
AI_API_KEY=your-kimi-api-key
AI_PROVIDER=kimi
AI_MODEL=moonshot-v1-8k
```

### 方式三：Claude (Anthropic)

```env
AI_API_KEY=your-claude-api-key
AI_PROVIDER=claude
AI_MODEL=claude-3-sonnet-20240229
```

---

## 💳 配置 Stripe 支付（可选）

1. 访问 https://dashboard.stripe.com/
2. 获取 API Keys
3. 配置：

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## 📊 配置 Google AdSense（可选）

1. 访问 https://www.google.com/adsense
2. 获取发布者ID
3. 在 `public/index.html` 中替换广告代码：

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-YOUR_ID"></script>
```

---

## 🛠️ 开发命令

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start

# 基础版本（无AI集成）
npm run start:basic
```

---

## 📁 项目结构

```
ai-seo-writer/
├── public/              # 前端文件
│   ├── index.html       # 主页面
│   ├── css/
│   │   └── style.css    # 样式
│   └── js/
│       └── app.js       # 前端逻辑
├── services/
│   └── ai.js            # AI生成服务
├── server.js            # 基础服务器
├── server-pro.js        # 完整版服务器（推荐）
├── package.json
├── .env.example         # 环境变量示例
└── README.md
```

---

## 🌐 部署

### Vercel

```bash
npm i -g vercel
vercel
```

### Railway

1. 连接 GitHub 仓库
2. 添加环境变量
3. 自动部署

### 自己的服务器

```bash
git clone <repo>
cd ai-seo-writer
npm install
# 配置 .env
npm start
```

---

## 📈 变现策略

### 1. Google AdSense
- 免费用户页面展示广告
- 预计收益: $1-5 RPM

### 2. 订阅收费
- 专业版: ¥199/月
- 企业版: ¥699/月

### 3. 其他变现方式
- 联盟营销（推荐写作工具）
- 付费广告位
- 数据洞察报告

---

## 🎯 SEO 优化建议

1. **内容营销**：用工具自己生成SEO文章吸引流量
2. **长尾关键词**： targeting 低竞争关键词
3. **产品嵌入**：在相关博客文章里推荐自己的工具
4. **社媒推广**：Twitter/X, Reddit, 知乎等平台分享

---

## 📝 更新日志

### v1.0.0
- ✨ AI内容生成
- 📊 实时SEO分析
- 💳 订阅系统框架
- 🎨 现代化UI
- 📱 响应式设计

---

有问题或建议？欢迎反馈！
