const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.db');

let db;

function init() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                console.error('数据库连接失败:', err);
                reject(err);
                return;
            }
            console.log('数据库已连接');
            createTables().then(resolve).catch(reject);
        });
    });
}

function createTables() {
    return new Promise((resolve, reject) => {
        // 账号表
        db.run(`
            CREATE TABLE IF NOT EXISTS accounts (
                id TEXT PRIMARY KEY,
                platform TEXT NOT NULL,
                name TEXT NOT NULL,
                token TEXT,
                config TEXT,
                created_at TEXT NOT NULL
            )
        `, (err) => {
            if (err) reject(err);
        });

        // 排期表
        db.run(`
            CREATE TABLE IF NOT EXISTS schedules (
                id TEXT PRIMARY KEY,
                account_id TEXT,
                content TEXT NOT NULL,
                scheduled_time TEXT NOT NULL,
                platforms TEXT,
                status TEXT DEFAULT 'pending',
                created_at TEXT NOT NULL,
                FOREIGN KEY (account_id) REFERENCES accounts(id)
            )
        `, (err) => {
            if (err) reject(err);
        });

        // 发布历史表
        db.run(`
            CREATE TABLE IF NOT EXISTS publish_history (
                id TEXT PRIMARY KEY,
                schedule_id TEXT,
                account_id TEXT,
                content TEXT,
                platforms TEXT,
                status TEXT,
                result TEXT,
                published_at TEXT NOT NULL
            )
        `, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

// 账号相关操作
function getAllAccounts() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM accounts ORDER BY created_at DESC', [], (err, rows) => {
            if (err) reject(err);
            else {
                rows.forEach(row => {
                    try {
                        row.config = JSON.parse(row.config || '{}');
                    } catch {
                        row.config = {};
                    }
                });
                resolve(rows);
            }
        });
    });
}

function addAccount(account) {
    return new Promise((resolve, reject) => {
        const { id, platform, name, token, config, created_at } = account;
        db.run(
            'INSERT INTO accounts (id, platform, name, token, config, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [id, platform, name, token, config, created_at],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

function updateAccount(id, updates) {
    return new Promise((resolve, reject) => {
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = [...Object.values(updates), id];
        db.run(
            `UPDATE accounts SET ${fields} WHERE id = ?`,
            values,
            function(err) {
                if (err) reject(err);
                else resolve(this.changes);
            }
        );
    });
}

function deleteAccount(id) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM accounts WHERE id = ?', [id], function(err) {
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
}

// 排期相关操作
function getAllSchedules() {
    return new Promise((resolve, reject) => {
        db.all(`
            SELECT s.*, a.name as account_name, a.platform 
            FROM schedules s 
            LEFT JOIN accounts a ON s.account_id = a.id 
            ORDER BY s.scheduled_time DESC
        `, [], (err, rows) => {
            if (err) reject(err);
            else {
                rows.forEach(row => {
                    try {
                        row.platforms = JSON.parse(row.platforms || '[]');
                    } catch {
                        row.platforms = [];
                    }
                });
                resolve(rows);
            }
        });
    });
}

function getSchedulesByMonth(year, month) {
    return new Promise((resolve, reject) => {
        const startDate = `${year}-${month.padStart(2, '0')}-01`;
        const endDate = `${year}-${String(parseInt(month) + 1).padStart(2, '0')}-01`;
        
        db.all(`
            SELECT s.*, a.name as account_name, a.platform 
            FROM schedules s 
            LEFT JOIN accounts a ON s.account_id = a.id 
            WHERE s.scheduled_time >= ? AND s.scheduled_time < ?
            ORDER BY s.scheduled_time
        `, [startDate, endDate], (err, rows) => {
            if (err) reject(err);
            else {
                rows.forEach(row => {
                    try {
                        row.platforms = JSON.parse(row.platforms || '[]');
                    } catch {
                        row.platforms = [];
                    }
                });
                resolve(rows);
            }
        });
    });
}

function getPendingSchedules() {
    return new Promise((resolve, reject) => {
        const now = new Date().toISOString();
        db.all(`
            SELECT s.*, a.name as account_name, a.platform, a.token 
            FROM schedules s 
            LEFT JOIN accounts a ON s.account_id = a.id 
            WHERE s.status = 'pending' AND s.scheduled_time <= ?
            ORDER BY s.scheduled_time
        `, [now], (err, rows) => {
            if (err) reject(err);
            else {
                rows.forEach(row => {
                    try {
                        row.platforms = JSON.parse(row.platforms || '[]');
                    } catch {
                        row.platforms = [];
                    }
                });
                resolve(rows);
            }
        });
    });
}

function addSchedule(schedule) {
    return new Promise((resolve, reject) => {
        const { id, account_id, content, scheduled_time, platforms, status, created_at } = schedule;
        db.run(
            'INSERT INTO schedules (id, account_id, content, scheduled_time, platforms, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id, account_id, content, scheduled_time, platforms, status, created_at],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

function updateSchedule(id, updates) {
    return new Promise((resolve, reject) => {
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = [...Object.values(updates), id];
        db.run(
            `UPDATE schedules SET ${fields} WHERE id = ?`,
            values,
            function(err) {
                if (err) reject(err);
                else resolve(this.changes);
            }
        );
    });
}

function deleteSchedule(id) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM schedules WHERE id = ?', [id], function(err) {
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
}

// 发布历史
function addPublishHistory(history) {
    return new Promise((resolve, reject) => {
        const { id, schedule_id, account_id, content, platforms, status, result, published_at } = history;
        db.run(
            'INSERT INTO publish_history (id, schedule_id, account_id, content, platforms, status, result, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [id, schedule_id, account_id, content, platforms, status, result, published_at],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

function getPublishHistory() {
    return new Promise((resolve, reject) => {
        db.all(`
            SELECT h.*, a.name as account_name, a.platform 
            FROM publish_history h 
            LEFT JOIN accounts a ON h.account_id = a.id 
            ORDER BY h.published_at DESC 
            LIMIT 100
        `, [], (err, rows) => {
            if (err) reject(err);
            else {
                rows.forEach(row => {
                    try {
                        row.platforms = JSON.parse(row.platforms || '[]');
                        row.result = JSON.parse(row.result || '{}');
                    } catch {
                        row.platforms = [];
                        row.result = {};
                    }
                });
                resolve(rows);
            }
        });
    });
}

// 统计数据
function getStats() {
    return new Promise((resolve, reject) => {
        const stats = {};
        
        db.get('SELECT COUNT(*) as count FROM accounts', [], (err, row) => {
            if (err) reject(err);
            else {
                stats.totalAccounts = row.count;
                
                db.get("SELECT COUNT(*) as count FROM schedules WHERE status = 'pending'", [], (err, row) => {
                    if (err) reject(err);
                    else {
                        stats.pendingSchedules = row.count;
                        
                        db.get("SELECT COUNT(*) as count FROM schedules WHERE status = 'published'", [], (err, row) => {
                            if (err) reject(err);
                            else {
                                stats.publishedSchedules = row.count;
                                
                                db.get("SELECT COUNT(*) as count FROM publish_history WHERE status = 'success'", [], (err, row) => {
                                    if (err) reject(err);
                                    else {
                                        stats.successPublishes = row.count;
                                        
                                        db.get("SELECT COUNT(*) as count FROM publish_history WHERE status = 'failed'", [], (err, row) => {
                                            if (err) reject(err);
                                            else {
                                                stats.failedPublishes = row.count;
                                                resolve(stats);
                                            }
                                        });
                                    }
                                });
                            }
                        });
                    }
                });
            }
        });
    });
}

module.exports = {
    init,
    getAllAccounts,
    addAccount,
    updateAccount,
    deleteAccount,
    getAllSchedules,
    getSchedulesByMonth,
    getPendingSchedules,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    addPublishHistory,
    getPublishHistory,
    getStats
};
