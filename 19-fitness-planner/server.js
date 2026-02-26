const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3519;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 生成健身计划
app.post('/api/generate-plan', (req, res) => {
    const { age, weight, height, goal, level } = req.body;
    
    const plans = {
        lose: {
            name: '减脂计划',
            days: [
                { day: '周一', focus: '有氧+全身', exercises: ['慢跑30分钟', '开合跳3组x20', '波比跳3组x10'] },
                { day: '周二', focus: '休息日', exercises: ['轻度拉伸', '步行'] },
                { day: '周三', focus: '力量训练', exercises: ['深蹲3组x15', '俯卧撑3组x12', '平板支撑3组x30秒'] },
                { day: '周四', focus: '有氧', exercises: ['游泳或骑行45分钟'] },
                { day: '周五', focus: 'HIIT', exercises: ['高强度间歇训练20分钟'] },
                { day: '周六', focus: '户外活动', exercises: ['徒步或球类运动'] },
                { day: '周日', focus: '休息日', exercises: ['瑜伽', '冥想'] }
            ]
        },
        muscle: {
            name: '增肌计划',
            days: [
                { day: '周一', focus: '胸部+三头', exercises: ['卧推4组x8-12', '上斜哑铃卧推3组x10', '三头下压3组x12'] },
                { day: '周二', focus: '背部+二头', exercises: ['引体向上4组x力竭', '杠铃划船4组x8-12', '二头弯举3组x12'] },
                { day: '周三', focus: '休息日', exercises: ['轻度有氧', '拉伸'] },
                { day: '周四', focus: '腿部', exercises: ['深蹲4组x8-12', '腿举3组x12', '腿弯举3组x12'] },
                { day: '周五', focus: '肩部+手臂', exercises: ['肩推4组x8-12', '侧平举3组x15', '臂屈伸3组x12'] },
                { day: '周六', focus: '核心', exercises: ['平板支撑', '俄罗斯转体', '悬垂举腿'] },
                { day: '周日', focus: '休息日', exercises: ['完全休息'] }
            ]
        },
        maintain: {
            name: '维持计划',
            days: [
                { day: '周一', focus: '全身训练', exercises: ['深蹲', '俯卧撑', '引体向上'] },
                { day: '周二', focus: '有氧', exercises: ['慢跑或游泳30分钟'] },
                { day: '周三', focus: '休息日', exercises: ['拉伸'] },
                { day: '周四', focus: '力量', exercises: ['哑铃训练', '核心训练'] },
                { day: '周五', focus: '有氧', exercises: ['骑行或椭圆机'] },
                { day: '周六', focus: '功能性训练', exercises: ['壶铃训练', 'TRX'] },
                { day: '周日', focus: '休息日', exercises: ['瑜伽'] }
            ]
        }
    };
    
    const plan = plans[goal] || plans.maintain;
    res.json({ plan, bmi: (weight / ((height/100) ** 2)).toFixed(1) });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`💪 健身计划生成器运行在 http://localhost:${PORT}`));
