const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const db = require('./database');

// 模拟发布到不同平台
async function publishToPlatform(platform, content, token) {
    // 这里是模拟发布，实际使用时应调用各平台的API
    console.log(`发布到 ${platform}: ${content.substring(0, 50)}...`);
    
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 返回模拟结果
    return {
        success: true,
        platform,
        postId: `mock_${Date.now()}`,
        url: `https://${platform}.com/post/mock_${Date.now()}`,
        publishedAt: new Date().toISOString()
    };
}

// 检查并发布待发布内容
async function checkAndPublish() {
    try {
        const pendingSchedules = await db.getPendingSchedules();
        
        for (const schedule of pendingSchedules) {
            console.log(`处理排期: ${schedule.id} - ${schedule.content.substring(0, 30)}...`);
            
            const results = [];
            let allSuccess = true;
            
            // 发布到各个平台
            for (const platform of schedule.platforms) {
                try {
                    // 获取账号的token（这里简化处理，实际应该根据平台获取对应的token）
                    const token = schedule.token;
                    const result = await publishToPlatform(platform, schedule.content, token);
                    results.push(result);
                } catch (error) {
                    console.error(`发布到 ${platform} 失败:`, error);
                    results.push({
                        success: false,
                        platform,
                        error: error.message
                    });
                    allSuccess = false;
                }
            }
            
            // 更新排期状态
            await db.updateSchedule(schedule.id, {
                status: allSuccess ? 'published' : 'failed'
            });
            
            // 记录发布历史
            await db.addPublishHistory({
                id: uuidv4(),
                schedule_id: schedule.id,
                account_id: schedule.account_id,
                content: schedule.content,
                platforms: JSON.stringify(schedule.platforms),
                status: allSuccess ? 'success' : 'failed',
                result: JSON.stringify(results),
                published_at: new Date().toISOString()
            });
            
            console.log(`排期 ${schedule.id} 处理完成: ${allSuccess ? '成功' : '失败'}`);
        }
    } catch (error) {
        console.error('检查发布任务失败:', error);
    }
}

// 立即发布
async function publishNow(accountId, content, platforms) {
    const results = [];
    
    for (const platform of platforms) {
        try {
            const result = await publishToPlatform(platform, content, null);
            results.push(result);
        } catch (error) {
            results.push({
                success: false,
                platform,
                error: error.message
            });
        }
    }
    
    // 记录发布历史
    await db.addPublishHistory({
        id: uuidv4(),
        schedule_id: null,
        account_id: accountId,
        content: content,
        platforms: JSON.stringify(platforms),
        status: results.some(r => r.success) ? 'success' : 'failed',
        result: JSON.stringify(results),
        published_at: new Date().toISOString()
    });
    
    return results;
}

module.exports = {
    checkAndPublish,
    publishNow
};
