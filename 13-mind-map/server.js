const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3513;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    // 处理 URL
    let filePath = req.url === '/' ? '/index.html' : req.url;
    filePath = path.join(ROOT_DIR, filePath);
    
    const extname = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';
    
    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 Not Found</h1>', 'utf-8');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 
                'Content-Type': contentType,
                'Cache-Control': 'no-cache'
            });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`🧠 思维导图工具已启动！`);
    console.log(`📍 访问地址: http://localhost:${PORT}`);
    console.log(`========================================`);
    console.log(`功能列表：`);
    console.log(`  • 节点增删改`);
    console.log(`  • 拖拽布局`);
    console.log(`  • 导出图片/PDF`);
    console.log(`  • 快捷键支持`);
    console.log(`========================================`);
});

// 优雅退出
process.on('SIGINT', () => {
    console.log('\n👋 服务器已关闭');
    process.exit(0);
});
