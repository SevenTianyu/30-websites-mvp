// 常用时区列表
const timezones = [
    { name: '北京时间', zone: 'Asia/Shanghai', city: '北京/上海' },
    { name: '东京时间', zone: 'Asia/Tokyo', city: '东京' },
    { name: '悉尼时间', zone: 'Australia/Sydney', city: '悉尼' },
    { name: '新加坡时间', zone: 'Asia/Singapore', city: '新加坡' },
    { name: '迪拜时间', zone: 'Asia/Dubai', city: '迪拜' },
    { name: '莫斯科时间', zone: 'Europe/Moscow', city: '莫斯科' },
    { name: '柏林时间', zone: 'Europe/Berlin', city: '柏林' },
    { name: '巴黎时间', zone: 'Europe/Paris', city: '巴黎' },
    { name: '伦敦时间', zone: 'Europe/London', city: '伦敦' },
    { name: '纽约时间', zone: 'America/New_York', city: '纽约' },
    { name: '芝加哥时间', zone: 'America/Chicago', city: '芝加哥' },
    { name: '丹佛时间', zone: 'America/Denver', city: '丹佛' },
    { name: '洛杉矶时间', zone: 'America/Los_Angeles', city: '洛杉矶' },
    { name: '温哥华时间', zone: 'America/Vancouver', city: '温哥华' },
    { name: '夏威夷时间', zone: 'Pacific/Honolulu', city: '夏威夷' },
    { name: '奥克兰时间', zone: 'Pacific/Auckland', city: '奥克兰' },
    { name: '孟买时间', zone: 'Asia/Kolkata', city: '孟买' },
    { name: '首尔时间', zone: 'Asia/Seoul', city: '首尔' },
    { name: '曼谷时间', zone: 'Asia/Bangkok', city: '曼谷' },
    { name: '旧金山时间', zone: 'America/Los_Angeles', city: '旧金山' },
];

// 默认显示的时钟
let activeClocks = [
    { name: '北京时间', zone: 'Asia/Shanghai', city: '北京/上海' },
    { name: '东京时间', zone: 'Asia/Tokyo', city: '东京' },
    { name: '伦敦时间', zone: 'Europe/London', city: '伦敦' },
    { name: '纽约时间', zone: 'America/New_York', city: '纽约' },
];

// 初始化
function init() {
    populateTimezoneSelects();
    renderClocks();
    updateClocks();
    setInterval(updateClocks, 1000);
    
    // 设置默认时间为当前时间
    const now = new Date();
    const localISO = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    document.getElementById('sourceTime').value = localISO;
    document.getElementById('meetingTime').value = localISO;
}

// 填充时区选择器
function populateTimezoneSelects() {
    const selects = ['timezoneSelect', 'sourceTimezone', 'targetTimezone', 'meetingBaseTimezone'];
    
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        timezones.forEach(tz => {
            const option = document.createElement('option');
            option.value = tz.zone;
            option.textContent = `${tz.city} (${tz.name})`;
            select.appendChild(option);
        });
        
        // 设置默认值
        if (selectId === 'timezoneSelect') return;
        if (selectId === 'sourceTimezone' || selectId === 'meetingBaseTimezone') {
            select.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
        } else if (selectId === 'targetTimezone') {
            select.value = 'America/New_York';
        }
    });
}

// 渲染时钟卡片
function renderClocks() {
    const grid = document.getElementById('clocksGrid');
    grid.innerHTML = '';
    
    activeClocks.forEach((clock, index) => {
        const card = document.createElement('div');
        card.className = 'clock-card';
        card.innerHTML = `
            <button class="remove" onclick="removeClock(${index})">×</button>
            <div class="city">${clock.city}</div>
            <div class="timezone">${clock.zone}</div>
            <div class="time" id="time-${index}">--:--:--</div>
            <div class="date" id="date-${index}">----/--/--</div>
            <div class="offset" id="offset-${index}"></div>
        `;
        grid.appendChild(card);
    });
}

// 更新时钟显示
function updateClocks() {
    const now = new Date();
    
    activeClocks.forEach((clock, index) => {
        const timeEl = document.getElementById(`time-${index}`);
        const dateEl = document.getElementById(`date-${index}`);
        const offsetEl = document.getElementById(`offset-${index}`);
        
        if (!timeEl) return;
        
        const timeInZone = new Date(now.toLocaleString('en-US', { timeZone: clock.zone }));
        const localTime = new Date(now.toLocaleString('en-US', { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }));
        
        // 计算时差
        const diffHours = (timeInZone - localTime) / (1000 * 60 * 60);
        const diffRounded = Math.round(diffHours);
        const offsetText = diffRounded === 0 ? '与本地相同' : 
                          diffRounded > 0 ? `+${diffRounded}小时` : `${diffRounded}小时`;
        
        // 格式化时间
        const timeStr = now.toLocaleTimeString('zh-CN', {
            timeZone: clock.zone,
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const dateStr = now.toLocaleDateString('zh-CN', {
            timeZone: clock.zone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
        
        timeEl.textContent = timeStr;
        dateEl.textContent = dateStr;
        offsetEl.textContent = offsetText;
    });
}

// 添加时钟
function addClock() {
    const select = document.getElementById('timezoneSelect');
    const zone = select.value;
    
    if (!zone) return;
    
    const tz = timezones.find(t => t.zone === zone);
    if (tz && !activeClocks.find(c => c.zone === zone)) {
        activeClocks.push(tz);
        renderClocks();
    }
    
    select.value = '';
}

// 移除时钟
function removeClock(index) {
    activeClocks.splice(index, 1);
    renderClocks();
}

// 时间转换
function convertTime() {
    const sourceTime = document.getElementById('sourceTime').value;
    const sourceZone = document.getElementById('sourceTimezone').value;
    const targetZone = document.getElementById('targetTimezone').value;
    const targetInput = document.getElementById('targetTime');
    
    if (!sourceTime || !sourceZone || !targetZone) {
        alert('请选择完整的时间信息');
        return;
    }
    
    // 创建源时间的日期对象（假设为源时区的时间）
    const sourceDate = new Date(sourceTime);
    
    // 获取源时区的偏移
    const sourceOffset = getTimezoneOffset(sourceDate, sourceZone);
    const targetOffset = getTimezoneOffset(sourceDate, targetZone);
    
    // 计算目标时间
    const offsetDiff = (targetOffset - sourceOffset);
    const targetDate = new Date(sourceDate.getTime() + offsetDiff);
    
    // 格式化输出
    const formatted = formatDateTimeLocal(targetDate);
    targetInput.value = formatted;
}

// 获取时区偏移（毫秒）
function getTimezoneOffset(date, timezone) {
    const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
    const tzDate = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
    return utcDate.getTime() - tzDate.getTime();
}

// 格式化为 datetime-local 格式
function formatDateTimeLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// 会议时间规划
function planMeeting() {
    const meetingTime = document.getElementById('meetingTime').value;
    const baseZone = document.getElementById('meetingBaseTimezone').value;
    const resultsDiv = document.getElementById('meetingResults');
    
    if (!meetingTime || !baseZone) {
        alert('请选择会议时间和基准时区');
        return;
    }
    
    const baseDate = new Date(meetingTime);
    
    // 生成各个时区的时间表
    const majorCities = [
        { city: '北京/上海', zone: 'Asia/Shanghai' },
        { city: '东京', zone: 'Asia/Tokyo' },
        { city: '悉尼', zone: 'Australia/Sydney' },
        { city: '新加坡', zone: 'Asia/Singapore' },
        { city: '迪拜', zone: 'Asia/Dubai' },
        { city: '莫斯科', zone: 'Europe/Moscow' },
        { city: '柏林/巴黎', zone: 'Europe/Berlin' },
        { city: '伦敦', zone: 'Europe/London' },
        { city: '纽约', zone: 'America/New_York' },
        { city: '芝加哥', zone: 'America/Chicago' },
        { city: '洛杉矶/旧金山', zone: 'America/Los_Angeles' },
        { city: '夏威夷', zone: 'Pacific/Honolulu' },
        { city: '奥克兰', zone: 'Pacific/Auckland' },
    ];
    
    let html = '<table class="meeting-table"><thead><tr>';
    html += '<th>城市</th><th>时区</th><th>当地时间</th><th>星期</th><th>适合度</th>';
    html += '</tr></thead><tbody>';
    
    majorCities.forEach(city => {
        // 计算目标时区的时间
        const sourceOffset = getTimezoneOffset(baseDate, baseZone);
        const targetOffset = getTimezoneOffset(baseDate, city.zone);
        const offsetDiff = sourceOffset - targetOffset;
        const localDate = new Date(baseDate.getTime() - offsetDiff);
        
        const localTimeStr = localDate.toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
        
        const localDateStr = localDate.toLocaleDateString('zh-CN', {
            month: 'short',
            day: 'numeric'
        });
        
        const weekDay = localDate.toLocaleDateString('zh-CN', { weekday: 'short' });
        const hour = localDate.getHours();
        
        // 判断适合度
        let suitability = '';
        let timeClass = '';
        let rowClass = '';
        
        if (hour >= 9 && hour < 18) {
            suitability = '工作时间 ✅';
            timeClass = 'time-good';
            rowClass = 'business-hours';
        } else if (hour >= 7 && hour < 9 || hour >= 18 && hour < 22) {
            suitability = '可接受 ⚠️';
            timeClass = 'time-moderate';
        } else {
            suitability = '非工作时间 ❌';
            timeClass = 'time-bad';
        }
        
        html += `<tr class="${rowClass}">
            <td><strong>${city.city}</strong></td>
            <td>${city.zone.split('/')[1]}</td>
            <td class="${timeClass}">${localTimeStr}</td>
            <td>${weekDay} ${localDateStr}</td>
            <td class="${timeClass}">${suitability}</td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    
    resultsDiv.innerHTML = html;
    resultsDiv.classList.add('show');
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', init);
