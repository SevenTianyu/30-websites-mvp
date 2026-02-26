const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const cron = require('node-cron');
const { v4: uuidv4 } = require('uuid');

// 数据库模块
const db = require('./database');
// 发布调度器
const scheduler = require('./scheduler');

const app = express();
const PORT = 3507;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 初始化数据库
db.init();

// ============ API路由 ============

// 获取所有账号
app.get('/api/accounts', async (req, res) => {
    try {
        const accounts = await db.getAllAccounts();
        res.json({ success: true, data: accounts });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 添加账号
app.post('/api/accounts', async (req, res) => {
    try {
        const { platform, name, token, config } = req.body;
        const account = {
            id: uuidv4(),
            platform,
            name,
            token,
            config: JSON.stringify(config || {}),
            created_at: new Date().toISOString()
        };
        await db.addAccount(account);
        res.json({ success: true, data: account });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 更新账号
app.put('/api/accounts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        if (updates.config) {
            updates.config = JSON.stringify(updates.config);
        }
        await db.updateAccount(id, updates);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 删除账号
app.delete('/api/accounts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.deleteAccount(id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 获取所有排期
app.get('/api/schedules', async (req, res) => {
    try {
        const schedules = await db.getAllSchedules();
        res.json({ success: true, data: schedules });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 添加排期
app.post('/api/schedules', async (req, res) => {
    try {
        const { account_id, content, scheduled_time, platforms, status } = req.body;
        const schedule = {
            id: uuidv4(),
            account_id,
            content,
            scheduled_time,
            platforms: JSON.stringify(platforms || []),
            status: status || 'pending',
            created_at: new Date().toISOString()
        };
        await db.addSchedule(schedule);
        res.json({ success: true, data: schedule });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 更新排期
app.put('/api/schedules/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        if (updates.platforms) {
            updates.platforms = JSON.stringify(updates.platforms);
        }
        await db.updateSchedule(id, updates);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 删除排期
app.delete('/api/schedules/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.deleteSchedule(id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 获取日历事件
app.get('/api/calendar', async (req, res) => {
    try {
        const { year, month } = req.query;
        const schedules = await db.getSchedulesByMonth(year, month);
        res.json({ success: true, data: schedules });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 立即发布
app.post('/api/publish-now', async (req, res) => {
    try {
        const { account_id, content, platforms } = req.body;
        const result = await scheduler.publishNow(account_id, content, platforms);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 获取发布历史
app.get('/api/history', async (req, res) => {
    try {
        const history = await db.getPublishHistory();
        res.json({ success: true, data: history });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 获取统计数据
app.get('/api/stats', async (req, res) => {
    try {
        const stats = await db.getStats();
        res.json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 首页
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 启动定时任务检查（每分钟）
cron.schedule('* * * * *', async () => {
    console.log('[' + new Date().toISOString() + '] 检查待发布内容...');
    await scheduler.checkAndPublish();
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`=================================`);
    console.log(`社交媒体排期工具已启动`);
    console.log(`访问地址: http://localhost:${PORT}`);
    console.log(`=================================`);
});

module.exports = app;
