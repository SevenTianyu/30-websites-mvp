/**
 * 单位换算器核心逻辑
 * 支持：长度、重量、温度、面积、体积、速度、数字存储
 */

// 单位定义和转换系数
const unitData = {
    length: {
        name: '长度',
        base: 'm',
        units: {
            nm: { name: '纳米', factor: 1e-9 },
            um: { name: '微米', factor: 1e-6 },
            mm: { name: '毫米', factor: 0.001 },
            cm: { name: '厘米', factor: 0.01 },
            dm: { name: '分米', factor: 0.1 },
            m: { name: '米', factor: 1 },
            km: { name: '千米', factor: 1000 },
            in: { name: '英寸', factor: 0.0254 },
            ft: { name: '英尺', factor: 0.3048 },
            yd: { name: '码', factor: 0.9144 },
            mi: { name: '英里', factor: 1609.344 },
            nmi: { name: '海里', factor: 1852 },
            chi: { name: '尺', factor: 0.333333 },
            cun: { name: '寸', factor: 0.033333 }
        }
    },
    weight: {
        name: '重量',
        base: 'kg',
        units: {
            mg: { name: '毫克', factor: 1e-6 },
            g: { name: '克', factor: 0.001 },
            kg: { name: '千克', factor: 1 },
            t: { name: '吨', factor: 1000 },
            oz: { name: '盎司', factor: 0.0283495 },
            lb: { name: '磅', factor: 0.453592 },
            st: { name: '英石', factor: 6.35029 },
            jin: { name: '斤', factor: 0.5 },
            liang: { name: '两', factor: 0.05 }
        }
    },
    temperature: {
        name: '温度',
        units: {
            c: { name: '摄氏度' },
            f: { name: '华氏度' },
            k: { name: '开尔文' },
            r: { name: '兰氏度' }
        }
    },
    area: {
        name: '面积',
        base: 'm2',
        units: {
            mm2: { name: '平方毫米', factor: 1e-6 },
            cm2: { name: '平方厘米', factor: 1e-4 },
            dm2: { name: '平方分米', factor: 0.01 },
            m2: { name: '平方米', factor: 1 },
            a: { name: '公亩', factor: 100 },
            ha: { name: '公顷', factor: 10000 },
            km2: { name: '平方千米', factor: 1e6 },
            in2: { name: '平方英寸', factor: 0.00064516 },
            ft2: { name: '平方英尺', factor: 0.092903 },
            ac: { name: '英亩', factor: 4046.86 },
            mu: { name: '亩', factor: 666.667 }
        }
    },
    volume: {
        name: '体积',
        base: 'l',
        units: {
            ml: { name: '毫升', factor: 0.001 },
            cl: { name: '厘升', factor: 0.01 },
            dl: { name: '分升', factor: 0.1 },
            l: { name: '升', factor: 1 },
            m3: { name: '立方米', factor: 1000 },
            cm3: { name: '立方厘米', factor: 0.001 },
            mm3: { name: '立方毫米', factor: 1e-6 },
            gal_us: { name: '美制加仑', factor: 3.78541 },
            gal_uk: { name: '英制加仑', factor: 4.54609 },
            qt: { name: '夸脱', factor: 0.946353 },
            pt: { name: '品脱', factor: 0.473176 },
            cup: { name: '杯', factor: 0.24 },
            fl_oz: { name: '液盎司', factor: 0.0295735 }
        }
    },
    speed: {
        name: '速度',
        base: 'mps',
        units: {
            mps: { name: '米/秒', factor: 1 },
            kmh: { name: '千米/时', factor: 0.277778 },
            mph: { name: '英里/时', factor: 0.44704 },
            knot: { name: '节', factor: 0.514444 },
            mach: { name: '马赫', factor: 340.3 },
            fps: { name: '英尺/秒', factor: 0.3048 },
            c: { name: '光速', factor: 299792458 }
        }
    },
    digital: {
        name: '数字存储',
        base: 'b',
        units: {
            b: { name: '字节', factor: 1 },
            kb: { name: 'KB', factor: 1024 },
            mb: { name: 'MB', factor: 1048576 },
            gb: { name: 'GB', factor: 1073741824 },
            tb: { name: 'TB', factor: 1099511627776 },
            pb: { name: 'PB', factor: 1.1259e15 },
            bit: { name: '比特', factor: 0.125 },
            kbit: { name: 'Kbit', factor: 128 },
            mbit: { name: 'Mbit', factor: 131072 }
        }
    }
};

// 当前状态
let currentCategory = 'length';
let currentFromUnit = '';
let currentToUnit = '';

// DOM 元素
const elements = {
    tabs: document.querySelectorAll('.tab-btn'),
    input: document.getElementById('input-value'),
    fromUnit: document.getElementById('from-unit'),
    toUnit: document.getElementById('to-unit'),
    swapBtn: document.getElementById('swap-btn'),
    convertBtn: document.getElementById('convert-btn'),
    resultValue: document.getElementById('result-value'),
    resultUnit: document.getElementById('result-unit'),
    formula: document.getElementById('formula'),
    quickList: document.getElementById('quick-list')
};

/**
 * 初始化
 */
function init() {
    // 绑定标签切换
    elements.tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            switchCategory(tab.dataset.category);
        });
    });

    // 绑定单位选择变化
    elements.fromUnit.addEventListener('change', handleConversion);
    elements.toUnit.addEventListener('change', handleConversion);
    elements.input.addEventListener('input', handleConversion);

    // 绑定交换按钮
    elements.swapBtn.addEventListener('click', swapUnits);

    // 绑定换算按钮
    elements.convertBtn.addEventListener('click', handleConversion);

    // 初始化默认类别
    switchCategory('length');
}

/**
 * 切换类别
 */
function switchCategory(category) {
    currentCategory = category;

    // 更新标签样式
    elements.tabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.category === category);
    });

    // 更新单位选项
    updateUnitOptions();

    // 重置输入
    elements.input.value = '';
    elements.resultValue.textContent = '0';
    elements.resultUnit.textContent = '';
    elements.formula.textContent = '';

    // 更新快速参考
    updateQuickConversions();
}

/**
 * 更新单位下拉选项
 */
function updateUnitOptions() {
    const data = unitData[currentCategory];
    const units = Object.entries(data.units);

    // 清空选项
    elements.fromUnit.innerHTML = '';
    elements.toUnit.innerHTML = '';

    // 添加选项
    units.forEach(([key, unit]) => {
        const option1 = new Option(unit.name, key);
        const option2 = new Option(unit.name, key);
        elements.fromUnit.add(option1);
        elements.toUnit.add(option2);
    });

    // 设置默认值
    const keys = Object.keys(data.units);
    elements.fromUnit.value = keys[0];
    elements.toUnit.value = keys[1] || keys[0];

    currentFromUnit = elements.fromUnit.value;
    currentToUnit = elements.toUnit.value;
}

/**
 * 执行换算
 */
function handleConversion() {
    const inputValue = parseFloat(elements.input.value);
    
    if (isNaN(inputValue)) {
        elements.resultValue.textContent = '0';
        elements.formula.textContent = '';
        return;
    }

    currentFromUnit = elements.fromUnit.value;
    currentToUnit = elements.toUnit.value;

    let result;
    let formulaText;

    if (currentCategory === 'temperature') {
        result = convertTemperature(inputValue, currentFromUnit, currentToUnit);
        formulaText = getTemperatureFormula(currentFromUnit, currentToUnit);
    } else {
        result = convertStandard(inputValue, currentFromUnit, currentToUnit);
        formulaText = getStandardFormula(currentFromUnit, currentToUnit);
    }

    // 格式化结果
    const formattedResult = formatNumber(result);
    elements.resultValue.textContent = formattedResult;
    elements.resultUnit.textContent = unitData[currentCategory].units[currentToUnit].name;
    elements.formula.textContent = formulaText;
}

/**
 * 标准单位换算（使用系数）
 */
function convertStandard(value, fromUnit, toUnit) {
    if (fromUnit === toUnit) return value;

    const data = unitData[currentCategory];
    const fromFactor = data.units[fromUnit].factor;
    const toFactor = data.units[toUnit].factor;

    // 转换为基准单位，再转换为目标单位
    const baseValue = value * fromFactor;
    return baseValue / toFactor;
}

/**
 * 温度换算（特殊处理）
 */
function convertTemperature(value, fromUnit, toUnit) {
    if (fromUnit === toUnit) return value;

    // 先转换为摄氏度
    let celsius;
    switch (fromUnit) {
        case 'c': celsius = value; break;
        case 'f': celsius = (value - 32) * 5/9; break;
        case 'k': celsius = value - 273.15; break;
        case 'r': celsius = (value - 491.67) * 5/9; break;
    }

    // 再从摄氏度转换为目标单位
    switch (toUnit) {
        case 'c': return celsius;
        case 'f': return celsius * 9/5 + 32;
        case 'k': return celsius + 273.15;
        case 'r': return (celsius + 273.15) * 1.8;
    }
}

/**
 * 获取标准换算公式文本
 */
function getStandardFormula(fromUnit, toUnit) {
    if (fromUnit === toUnit) return '相同单位，数值不变';

    const data = unitData[currentCategory];
    const fromName = data.units[fromUnit].name;
    const toName = data.units[toUnit].name;
    const fromFactor = data.units[fromUnit].factor;
    const toFactor = data.units[toUnit].factor;
    const ratio = fromFactor / toFactor;

    if (ratio >= 1) {
        return `1 ${fromName} = ${formatNumber(ratio)} ${toName}`;
    } else {
        return `1 ${toName} = ${formatNumber(1/ratio)} ${fromName}`;
    }
}

/**
 * 获取温度换算公式文本
 */
function getTemperatureFormula(fromUnit, toUnit) {
    const formulas = {
        'c-f': '°F = °C × 9/5 + 32',
        'c-k': 'K = °C + 273.15',
        'c-r': '°R = (°C + 273.15) × 9/5',
        'f-c': '°C = (°F - 32) × 5/9',
        'f-k': 'K = (°F - 32) × 5/9 + 273.15',
        'f-r': '°R = °F + 459.67',
        'k-c': '°C = K - 273.15',
        'k-f': '°F = (K - 273.15) × 9/5 + 32',
        'k-r': '°R = K × 9/5',
        'r-c': '°C = (°R - 491.67) × 5/9',
        'r-f': '°F = °R - 459.67',
        'r-k': 'K = °R × 5/9'
    };

    const key = `${fromUnit}-${toUnit}`;
    return formulas[key] || '';
}

/**
 * 交换单位
 */
function swapUnits() {
    const temp = elements.fromUnit.value;
    elements.fromUnit.value = elements.toUnit.value;
    elements.toUnit.value = temp;
    handleConversion();
}

/**
 * 格式化数字
 */
function formatNumber(num) {
    if (num === 0) return '0';
    
    // 处理极大或极小数
    if (Math.abs(num) >= 1e9 || (Math.abs(num) < 1e-6 && Math.abs(num) > 0)) {
        return num.toExponential(6);
    }

    // 保留合适的小数位数
    const str = num.toPrecision(12);
    const parsed = parseFloat(str);
    
    // 如果是整数，直接返回
    if (Number.isInteger(parsed)) {
        return parsed.toString();
    }

    // 否则保留最多6位小数
    return parsed.toFixed(6).replace(/\.?0+$/, '');
}

/**
 * 更新快速参考列表
 */
function updateQuickConversions() {
    const data = unitData[currentCategory];
    const units = Object.entries(data.units);
    const quickList = elements.quickList;

    quickList.innerHTML = '';

    // 添加一些常用换算
    const commonConversions = getCommonConversions();

    commonConversions.forEach(conv => {
        const item = document.createElement('div');
        item.className = 'quick-item';
        item.textContent = conv;
        quickList.appendChild(item);
    });
}

/**
 * 获取常用换算参考
 */
function getCommonConversions() {
    const conversions = {
        length: [
            '1 米 = 100 厘米',
            '1 千米 = 1000 米',
            '1 英寸 = 2.54 厘米',
            '1 英尺 = 30.48 厘米',
            '1 英里 = 1.609 千米'
        ],
        weight: [
            '1 千克 = 1000 克',
            '1 吨 = 1000 千克',
            '1 磅 = 0.454 千克',
            '1 盎司 = 28.35 克',
            '1 斤 = 500 克'
        ],
        temperature: [
            '0°C = 32°F',
            '100°C = 212°F',
            '人体正常体温: 37°C / 98.6°F',
            '水的冰点: 0°C / 273.15K'
        ],
        area: [
            '1 平方米 = 10000 平方厘米',
            '1 公顷 = 10000 平方米',
            '1 平方千米 = 100 公顷',
            '1 亩 ≈ 666.67 平方米',
            '1 英亩 ≈ 4047 平方米'
        ],
        volume: [
            '1 升 = 1000 毫升',
            '1 立方米 = 1000 升',
            '1 加仑(美) ≈ 3.785 升',
            '1 杯 = 240 毫升'
        ],
        speed: [
            '1 马赫 ≈ 1225 千米/时',
            '光速 = 299792458 米/秒',
            '1 节 = 1.852 千米/时'
        ],
        digital: [
            '1 KB = 1024 字节',
            '1 MB = 1024 KB',
            '1 GB = 1024 MB',
            '1 TB = 1024 GB',
            '1 字节 = 8 比特'
        ]
    };

    return conversions[currentCategory] || [];
}

// 启动应用
document.addEventListener('DOMContentLoaded', init);
