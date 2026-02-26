# JSON Formatter - JSON格式化工具

一个功能完整的 JSON 格式化、校验与转换工具。

## 功能特性

✨ **格式化/压缩**
- 将混乱的 JSON 格式化为易读的缩进格式
- 支持自定义缩进（2空格/4空格/Tab）
- 将格式化后的 JSON 压缩为单行

✅ **JSON 校验**
- 实时校验 JSON 格式
- 详细的错误提示
- 显示验证状态

🔄 **格式转换**
- JSON → CSV（数组/对象转换）
- JSON → XML
- JSON 转义/去转义

🎨 **代码高亮**
- 使用 highlight.js 实现语法高亮
- 暗色主题，护眼舒适

📋 **便捷操作**
- 从剪贴板粘贴
- 一键复制结果
- 文件上传/下载
- 加载示例数据

## 快速开始

### 方式一：直接打开
直接用浏览器打开 `index.html` 文件即可使用。

### 方式二：使用本地服务器
```bash
# 使用 Python
python -m http.server 3530

# 或使用 Node.js
npx http-server -p 3530

# 或使用提供的启动脚本（Windows）
start.bat
```

然后访问 http://localhost:3530

## 使用说明

1. 在左侧输入框粘贴或输入 JSON 数据
2. 点击工具栏按钮进行格式化、压缩或校验
3. 使用转换功能将 JSON 转为 CSV 或 XML
4. 右侧显示格式化/转换后的结果

## 技术栈

- HTML5
- CSS3 (渐变背景、毛玻璃效果)
- Vanilla JavaScript (ES6+)
- highlight.js (代码高亮)

## 文件结构

```
30-json-formatter/
├── index.html      # 主页面
├── start.bat       # Windows 启动脚本
└── README.md       # 说明文档
```

## 端口

默认端口: **3530**

## 截图

- 双栏布局：输入区 + 输出区
- 深色主题，支持代码高亮
- 实时状态显示
- Toast 通知提示
