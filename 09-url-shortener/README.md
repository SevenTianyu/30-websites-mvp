# URL Shortener - 短链接服务

一个简单、快速、可靠的短链接服务 MVP。

## 功能特性

- ✅ **长链接转短链接** - 将冗长的 URL 转换为简洁的短链接
- ✅ **点击统计** - 实时追踪短链接的点击次数
- ✅ **自定义短码** - 支持自定义短码（3-20位字母数字）
- ✅ **美观界面** - 现代化响应式设计

## 技术栈

- **后端**: Node.js + Express
- **数据库**: SQLite
- **前端**: 原生 HTML/CSS/JavaScript

## 安装运行

### 1. 安装依赖

```bash
npm install
```

### 2. 启动服务

```bash
npm start
# 或
npm run dev
```

### 3. 访问服务

打开浏览器访问: http://localhost:3509

## API 接口

### 创建短链接

```http
POST /api/shorten
Content-Type: application/json

{
    "url": "https://example.com/very/long/url",
    "customCode": "mylink"  // 可选，自定义短码
}
```

**响应:**
```json
{
    "success": true,
    "shortCode": "abc123",
    "shortUrl": "http://localhost:3509/abc123",
    "longUrl": "https://example.com/very/long/url",
    "isCustom": false
}
```

### 获取短链接统计

```http
GET /api/stats/:shortCode
```

**响应:**
```json
{
    "success": true,
    "shortCode": "abc123",
    "longUrl": "https://example.com/very/long/url",
    "clickCount": 42,
    "isCustom": false,
    "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 获取所有短链接列表

```http
GET /api/urls
```

**响应:**
```json
{
    "success": true,
    "urls": [
        {
            "shortCode": "abc123",
            "shortUrl": "http://localhost:3509/abc123",
            "longUrl": "https://example.com",
            "clickCount": 42,
            "isCustom": false,
            "createdAt": "2024-01-01T00:00:00.000Z"
        }
    ]
}
```

### 访问短链接

```http
GET /:shortCode
```

自动重定向到原始长链接，并增加点击计数。

## 项目结构

```
09-url-shortener/
├── server.js          # 主服务器文件
├── package.json       # 项目配置
├── urls.db           # SQLite 数据库（自动生成）
├── README.md         # 项目说明
└── public/           # 静态文件目录
    ├── index.html    # 主页
    ├── style.css     # 样式文件
    └── app.js        # 前端脚本
```

## 自定义短码规则

- 只能包含字母、数字、下划线 `_` 和连字符 `-`
- 长度必须在 3-20 位之间
- 不能与其他短码重复

## 端口配置

服务默认运行在 **3509** 端口，如需修改请编辑 `server.js` 中的 `PORT` 变量。

## 许可证

MIT
