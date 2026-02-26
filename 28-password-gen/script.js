/**
 * 密码生成器 - JavaScript 逻辑
 */

// DOM 元素
const passwordOutput = document.getElementById('passwordOutput');
const copyBtn = document.getElementById('copyBtn');
const generateBtn = document.getElementById('generateBtn');
const strengthFill = document.getElementById('strengthFill');
const strengthText = document.getElementById('strengthText');
const toast = document.getElementById('toast');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

// 随机密码设置
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const uppercaseCheck = document.getElementById('uppercase');
const lowercaseCheck = document.getElementById('lowercase');
const numbersCheck = document.getElementById('numbers');
const symbolsCheck = document.getElementById('symbols');
const excludeSimilarCheck = document.getElementById('excludeSimilar');

// 易记密码设置
const wordCountSlider = document.getElementById('wordCountSlider');
const wordCountValue = document.getElementById('wordCountValue');
const addNumbersCheck = document.getElementById('addNumbers');
const addSymbolsCheck = document.getElementById('addSymbols');
const capitalizeWordsCheck = document.getElementById('capitalizeWords');

// 标签页
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// 字符集
const CHAR_SETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
    similar: '0O1lI'
};

// 常用英语单词列表（用于生成易记密码）
const WORD_LIST = [
    'apple', 'banana', 'cherry', 'date', 'elder', 'fig', 'grape', 'honey', 'ice', 'juice',
    'kiwi', 'lemon', 'mango', 'nut', 'olive', 'pear', 'quince', 'rose', 'sage', 'tea',
    'umbrella', 'violet', 'water', 'xray', 'yellow', 'zebra', 'alpha', 'beta', 'gamma', 'delta',
    'echo', 'fox', 'golf', 'hotel', 'india', 'juliet', 'kilo', 'lima', 'mike', 'november',
    'oscar', 'papa', 'quebec', 'romeo', 'sierra', 'tango', 'uniform', 'victor', 'whiskey', 'xray',
    'yankee', 'zulu', 'red', 'blue', 'green', 'gold', 'silver', 'black', 'white', 'pink',
    'purple', 'orange', 'brown', 'gray', 'cyan', 'magenta', 'lime', 'navy', 'teal', 'coral',
    'azure', 'beige', 'crimson', 'ivory', 'khaki', 'plum', 'salmon', 'tan', 'violet', 'wheat',
    'amber', 'bronze', 'copper', 'jade', 'ruby', 'sapphire', 'emerald', 'topaz', 'pearl', 'onyx',
    'sun', 'moon', 'star', 'cloud', 'rain', 'snow', 'wind', 'storm', 'thunder', 'lightning',
    'ocean', 'river', 'lake', 'mountain', 'forest', 'desert', 'island', 'valley', 'canyon', 'beach',
    'tree', 'flower', 'grass', 'leaf', 'root', 'branch', 'bloom', 'seed', 'garden', 'meadow',
    'bird', 'fish', 'wolf', 'bear', 'lion', 'tiger', 'eagle', 'hawk', 'dove', 'swan',
    'cat', 'dog', 'horse', 'deer', 'fox', 'rabbit', 'mouse', 'snake', 'frog', 'duck',
    'happy', 'brave', 'calm', 'eager', 'fancy', 'gentle', 'jolly', 'kind', 'lucky', 'merry',
    'nice', 'proud', 'quick', 'sunny', 'tiny', 'wise', 'young', 'zesty', 'bold', 'cool',
    'bright', 'dark', 'deep', 'fair', 'fast', 'free', 'full', 'good', 'high', 'long',
    'new', 'old', 'open', 'rich', 'safe', 'soft', 'true', 'warm', 'wild', 'wise'
];

// 分隔符
const SEPARATORS = ['-', '_', '.', '!', '@', '#', '$'];

// 历史记录
let passwordHistory = JSON.parse(localStorage.getItem('passwordHistory') || '[]');

// 当前模式
let currentTab = 'random';

// 初始化
function init() {
    updateLengthDisplay();
    updateWordCountDisplay();
    renderHistory();
    bindEvents();
    generatePassword();
}

// 绑定事件
function bindEvents() {
    // 长度滑块
    lengthSlider.addEventListener('input', updateLengthDisplay);
    wordCountSlider.addEventListener('input', updateWordCountDisplay);
    
    // 生成按钮
    generateBtn.addEventListener('click', generatePassword);
    
    // 复制按钮
    copyBtn.addEventListener('click', () => copyToClipboard(passwordOutput.value));
    
    // 清空历史
    clearHistoryBtn.addEventListener('click', clearHistory);
    
    // 标签页切换
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    
    // 设置变化时重新生成
    [lengthSlider, uppercaseCheck, lowercaseCheck, numbersCheck, symbolsCheck, excludeSimilarCheck,
     wordCountSlider, addNumbersCheck, addSymbolsCheck, capitalizeWordsCheck].forEach(el => {
        el.addEventListener('change', generatePassword);
    });
}

// 更新长度显示
function updateLengthDisplay() {
    lengthValue.textContent = lengthSlider.value;
}

function updateWordCountDisplay() {
    wordCountValue.textContent = wordCountSlider.value;
}

// 切换标签页
function switchTab(tab) {
    currentTab = tab;
    tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
    tabContents.forEach(content => content.classList.toggle('active', content.id === tab + 'Tab'));
    generatePassword();
}

// 生成密码
function generatePassword() {
    let password;
    
    if (currentTab === 'random') {
        password = generateRandomPassword();
    } else {
        password = generateMemorablePassword();
    }
    
    passwordOutput.value = password;
    updateStrengthIndicator(password);
    
    if (password) {
        addToHistory(password);
    }
}

// 生成随机密码
function generateRandomPassword() {
    const length = parseInt(lengthSlider.value);
    let charset = '';
    
    if (uppercaseCheck.checked) charset += CHAR_SETS.uppercase;
    if (lowercaseCheck.checked) charset += CHAR_SETS.lowercase;
    if (numbersCheck.checked) charset += CHAR_SETS.numbers;
    if (symbolsCheck.checked) charset += CHAR_SETS.symbols;
    
    if (charset === '') {
        showToast('请至少选择一种字符类型', 'error');
        return '';
    }
    
    // 排除易混淆字符
    if (excludeSimilarCheck.checked) {
        for (const char of CHAR_SETS.similar) {
            charset = charset.replace(char, '');
        }
    }
    
    let password = '';
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    
    for (let i = 0; i < length; i++) {
        password += charset[array[i] % charset.length];
    }
    
    return password;
}

// 生成易记密码
function generateMemorablePassword() {
    const wordCount = parseInt(wordCountSlider.value);
    const addNumbers = addNumbersCheck.checked;
    const addSep = addSymbolsCheck.checked;
    const capitalize = capitalizeWordsCheck.checked;
    
    let words = [];
    const array = new Uint32Array(wordCount);
    crypto.getRandomValues(array);
    
    for (let i = 0; i < wordCount; i++) {
        let word = WORD_LIST[array[i] % WORD_LIST.length];
        if (capitalize) {
            word = word.charAt(0).toUpperCase() + word.slice(1);
        }
        words.push(word);
    }
    
    let password;
    
    if (addSep) {
        const sepArray = new Uint32Array(wordCount - 1);
        crypto.getRandomValues(sepArray);
        const separators = [];
        for (let i = 0; i < wordCount - 1; i++) {
            separators.push(SEPARATORS[sepArray[i] % SEPARATORS.length]);
        }
        
        password = words[0];
        for (let i = 1; i < wordCount; i++) {
            password += separators[i - 1] + words[i];
        }
    } else {
        password = words.join('');
    }
    
    if (addNumbers) {
        const numArray = new Uint32Array(2);
        crypto.getRandomValues(numArray);
        const num1 = (numArray[0] % 900) + 100; // 100-999
        const position = numArray[1] % 2; // 0 = 前面, 1 = 后面
        
        if (position === 0) {
            password = num1 + password;
        } else {
            password = password + num1;
        }
    }
    
    return password;
}

// 更新密码强度指示器
function updateStrengthIndicator(password) {
    if (!password) {
        strengthFill.className = 'strength-fill';
        strengthText.className = 'strength-text';
        strengthText.textContent = '强度: -';
        return;
    }
    
    const strength = calculatePasswordStrength(password);
    let strengthClass, strengthLabel;
    
    if (strength < 30) {
        strengthClass = 'weak';
        strengthLabel = '弱';
    } else if (strength < 60) {
        strengthClass = 'fair';
        strengthLabel = '一般';
    } else if (strength < 80) {
        strengthClass = 'good';
        strengthLabel = '良好';
    } else {
        strengthClass = 'strong';
        strengthLabel = '强';
    }
    
    strengthFill.className = 'strength-fill ' + strengthClass;
    strengthText.className = 'strength-text ' + strengthClass;
    strengthText.textContent = '强度: ' + strengthLabel;
}

// 计算密码强度
function calculatePasswordStrength(password) {
    let score = 0;
    const length = password.length;
    
    // 长度分数
    score += Math.min(length * 4, 40);
    
    // 字符类型分数
    if (/[a-z]/.test(password)) score += 10;
    if (/[A-Z]/.test(password)) score += 10;
    if (/[0-9]/.test(password)) score += 10;
    if (/[^a-zA-Z0-9]/.test(password)) score += 15;
    
    // 额外奖励
    if (length >= 12 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)) {
        score += 10;
    }
    
    // 重复字符惩罚
    const uniqueChars = new Set(password).size;
    const repeatPenalty = (length - uniqueChars) * 2;
    score -= repeatPenalty;
    
    // 连续字符惩罚
    let consecutivePenalty = 0;
    for (let i = 0; i < length - 1; i++) {
        if (Math.abs(password.charCodeAt(i) - password.charCodeAt(i + 1)) === 1) {
            consecutivePenalty += 1;
        }
    }
    score -= consecutivePenalty;
    
    return Math.max(0, Math.min(100, score));
}

// 添加到历史记录
function addToHistory(password) {
    // 避免重复
    passwordHistory = passwordHistory.filter(p => p !== password);
    passwordHistory.unshift(password);
    
    // 限制历史记录数量
    if (passwordHistory.length > 10) {
        passwordHistory = passwordHistory.slice(0, 10);
    }
    
    localStorage.setItem('passwordHistory', JSON.stringify(passwordHistory));
    renderHistory();
}

// 渲染历史记录
function renderHistory() {
    if (passwordHistory.length === 0) {
        historyList.innerHTML = '<p class="empty-history">暂无历史记录</p>';
        return;
    }
    
    historyList.innerHTML = passwordHistory.map((pwd, index) => `
        <div class="history-item">
            <span class="history-password" title="${pwd}">${pwd}</span>
            <div class="history-actions">
                <button class="history-btn" onclick="copyFromHistory('${pwd.replace(/'/g, "\\'")}')" title="复制">
                    📋
                </button>
                <button class="history-btn" onclick="usePassword('${pwd.replace(/'/g, "\\'")}')" title="使用">
                    ✓
                </button>
            </div>
        </div>
    `).join('');
}

// 从历史记录复制
function copyFromHistory(password) {
    copyToClipboard(password);
}

// 使用历史记录的密码
function usePassword(password) {
    passwordOutput.value = password;
    updateStrengthIndicator(password);
}

// 清空历史记录
function clearHistory() {
    passwordHistory = [];
    localStorage.removeItem('passwordHistory');
    renderHistory();
    showToast('历史记录已清空');
}

// 复制到剪贴板
async function copyToClipboard(text) {
    if (!text) {
        showToast('没有可复制的内容', 'error');
        return;
    }
    
    try {
        await navigator.clipboard.writeText(text);
        showToast('密码已复制到剪贴板', 'success');
    } catch (err) {
        // 降级方案
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.select();
        
        try {
            document.execCommand('copy');
            showToast('密码已复制到剪贴板', 'success');
        } catch (err) {
            showToast('复制失败，请手动复制', 'error');
        }
        
        document.body.removeChild(textArea);
    }
}

// 显示提示
function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// 启动
init();
