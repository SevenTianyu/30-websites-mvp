# 💰 理财计算器大全

专业的金融计算工具网站，提供房贷、复利、退休规划、投资收益率、税务计算等一站式理财计算服务。

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动服务器
npm start

# 开发模式（热重载）
npm run dev
```

访问 http://localhost:3520

## 📊 功能特性

### 1. 房贷计算器
- 支持等额本息和等额本金两种还款方式
- 计算月供、总还款额、总利息
- 提供详细的还款计划表

### 2. 复利计算器
- 初始投资 + 定投组合计算
- 支持不同复利频率（年/季/月/日）
- 年度资产增长明细

### 3. 退休规划计算器
- 基于当前储蓄和每月投入预测退休资金
- 考虑通胀因素影响
- 资金缺口分析

### 4. 投资收益率计算器
- 总收益率计算
- CAGR年化收益率
- 分红收入统计

### 5. 个人所得税计算器
- 2024年最新个税税率
- 专项附加扣除支持
- 实际税负率分析

## 🛠️ 技术栈

- **前端**: HTML5 + CSS3 + Vanilla JavaScript
- **后端**: Node.js + Express
- **样式**: 现代化金融专业风格，响应式设计
- **端口**: 3520

## 📁 项目结构

```
20-finance-calc/
├── server.js              # Express服务器
├── package.json           # 项目配置
├── public/
│   ├── index.html         # 主页面
│   ├── css/
│   │   └── style.css      # 样式文件
│   └── js/
│       └── calculators.js # 前端交互逻辑
└── README.md
```

## 🎯 API 接口

### POST /api/mortgage
房贷计算器接口

### POST /api/compound
复利计算器接口

### POST /api/retirement
退休规划计算器接口

### POST /api/investment
投资收益率计算器接口

### POST /api/tax
税务计算器接口

## 💵 变现配置

### Google AdSense
在 `public/index.html` 中替换以下占位符：
- `ca-pub-XXXXXXXXXXXXXXXX` - 你的发布者ID
- `data-ad-slot` - 广告单元ID

### 联盟链接
在金融产品推荐板块替换 `#` 为实际的联盟推广链接。

## 📝 更新日志

### v1.0.0 (2024)
- ✅ 房贷计算器（等额本息/等额本金）
- ✅ 复利计算器（含定投功能）
- ✅ 退休规划计算器
- ✅ 投资收益率计算器
- ✅ 个人所得税计算器
- ✅ 响应式设计
- ✅ Google AdSense 集成
- ✅ 金融产品推荐板块

## 📄 许可证

MIT License

---

💡 理财有风险，计算结果仅供参考，不构成投资建议。
