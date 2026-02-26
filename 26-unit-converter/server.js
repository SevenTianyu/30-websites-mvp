/**
 * 单位换算器服务端
 * 端口: 3526
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3526;
const PUBLIC_DIR = path.join(__dirname, 'public');

// MIME 类型映射
const mimeTypes = {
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

/**
 * 获取文件的 MIME 类型
 */
function getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * 处理静态文件请求
 */
function serveStaticFile(res, filePath) {
    const fullPath = path.join(PUBLIC_DIR, filePath);
    
    // 安全检查：确保请求的文件在 public 目录内
    if (!fullPath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('Forbidden');
        return;
    }

    fs.readFile(fullPath, (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('Not Found');
            } else {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Server Error');
            }
            return;
        }

        const mimeType = getMimeType(fullPath);
        res.writeHead(200, { 
            'Content-Type': mimeType,
            'Cache-Control': 'public, max-age=3600'
        });
        res.end(data);
    });
}

/**
 * 创建 HTTP 服务器
 */
const server = http.createServer((req, res) => {
    // 设置 CORS 头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // 只处理 GET 请求
    if (req.method !== 'GET') {
        res.writeHead(405, { 'Content-Type': 'text/plain' });
        res.end('Method Not Allowed');
        return;
    }

    // 解析 URL
    let url = req.url;
    
    // 处理根路径
    if (url === '/' || url === '/index.html') {
        serveStaticFile(res, 'index.html');
        return;
    }

    // 移除开头的斜杠
    if (url.startsWith('/')) {
        url = url.substring(1);
    }

    // 服务静态文件
    serveStaticFile(res, url);
});

// 启动服务器
server.listen(PORT, () => {
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║              🔄 单位换算器服务已启动                    ║');
    console.log('╠══════════════════════════════════════════════════════════╣');
    console.log(`║  访问地址: http://localhost:${PORT}                     ║`);
    console.log('║                                                          ║');
    console.log('║  支持功能:                                               ║');
    console.log('║  • 长度换算 (米、千米、英尺、英里等)                    ║');
    console.log('║  • 重量换算 (克、千克、磅、盎司等)                      ║');
    console.log('║  • 温度换算 (摄氏、华氏、开尔文)                        ║');
    console.log('║  • 面积换算 (平方米、公顷、亩等)                        ║');
    console.log('║  • 体积换算 (升、加仑、毫升等)                          ║');
    console.log('║  • 速度换算 (米/秒、千米/时、马赫等)                    ║');
    console.log('║  • 数字存储 (字节、KB、MB、GB、TB等)                    ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n正在关闭服务器...');
    server.close(() => {
        console.log('服务器已关闭');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('\n正在关闭服务器...');
    server.close(() => {
        console.log('服务器已关闭');
        process.exit(0);
    });
});
