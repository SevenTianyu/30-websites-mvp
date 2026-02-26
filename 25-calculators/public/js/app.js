/* ===== 多功能计算器 - JavaScript ===== */

// ===== 标签切换功能 =====
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        
        // 切换按钮状态
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // 切换内容
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    });
});

// ===== 科学计算器 =====
const ScientificCalculator = {
    display: document.getElementById('sci-display'),
    history: document.getElementById('sci-history'),
    currentValue: '0',
    previousValue: '',
    operator: null,
    shouldResetDisplay: false,

    init() {
        document.querySelectorAll('#scientific [data-number]').forEach(btn => {
            btn.addEventListener('click', () => this.appendNumber(btn.dataset.number));
        });
        
        document.querySelectorAll('#scientific [data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                switch(action) {
                    case 'clear': this.clear(); break;
                    case 'delete': this.delete(); break;
                    case 'decimal': this.addDecimal(); break;
                    case 'percent': this.percent(); break;
                    case 'add': this.setOperator('+'); break;
                    case 'subtract': this.setOperator('-'); break;
                    case 'multiply': this.setOperator('×'); break;
                    case 'divide': this.setOperator('÷'); break;
                    case 'equals': this.calculate(); break;
                }
            });
        });

        // 键盘支持
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    },

    appendNumber(num) {
        if (this.shouldResetDisplay) {
            this.currentValue = '';
            this.shouldResetDisplay = false;
        }
        if (this.currentValue === '0') {
            this.currentValue = num;
        } else {
            this.currentValue += num;
        }
        this.updateDisplay();
    },

    addDecimal() {
        if (this.shouldResetDisplay) {
            this.currentValue = '0';
            this.shouldResetDisplay = false;
        }
        if (!this.currentValue.includes('.')) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    },

    delete() {
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    },

    clear() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.history.textContent = '';
        this.updateDisplay();
    },

    percent() {
        const value = parseFloat(this.currentValue);
        this.currentValue = (value / 100).toString();
        this.updateDisplay();
    },

    setOperator(op) {
        if (this.operator !== null && !this.shouldResetDisplay) {
            this.calculate();
        }
        this.previousValue = this.currentValue;
        this.operator = op;
        this.shouldResetDisplay = true;
        this.history.textContent = `${this.previousValue} ${op}`;
    },

    calculate() {
        if (this.operator === null || this.previousValue === '') return;
        
        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);
        let result;

        switch(this.operator) {
            case '+': result = prev + current; break;
            case '-': result = prev - current; break;
            case '×': result = prev * current; break;
            case '÷': 
                if (current === 0) {
                    alert('不能除以零！');
                    return;
                }
                result = prev / current; 
                break;
            default: return;
        }

        this.history.textContent = `${this.previousValue} ${this.operator} ${this.currentValue} =`;
        this.currentValue = this.formatResult(result);
        this.operator = null;
        this.previousValue = '';
        this.shouldResetDisplay = true;
        this.updateDisplay();
    },

    formatResult(num) {
        if (Number.isInteger(num)) return num.toString();
        return parseFloat(num.toFixed(8)).toString();
    },

    updateDisplay() {
        this.display.textContent = this.currentValue;
    },

    handleKeyboard(e) {
        if (!document.getElementById('scientific').classList.contains('active')) return;
        
        if (e.key >= '0' && e.key <= '9') this.appendNumber(e.key);
        if (e.key === '.') this.addDecimal();
        if (e.key === 'Backspace') this.delete();
        if (e.key === 'Escape') this.clear();
        if (e.key === 'Enter' || e.key === '=') this.calculate();
        if (e.key === '+') this.setOperator('+');
        if (e.key === '-') this.setOperator('-');
        if (e.key === '*') this.setOperator('×');
        if (e.key === '/') {
            e.preventDefault();
            this.setOperator('÷');
        }
        if (e.key === '%') this.percent();
    }
};

// ===== BMI计算器 =====
const BMICalculator = {
    init() {
        document.getElementById('bmi-calc').addEventListener('click', () => this.calculate());
        
        // 回车支持
        document.getElementById('bmi-height').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.calculate();
        });
        document.getElementById('bmi-weight').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.calculate();
        });
    },

    calculate() {
        const height = parseFloat(document.getElementById('bmi-height').value);
        const weight = parseFloat(document.getElementById('bmi-weight').value);

        if (!height || !weight || height <= 0 || weight <= 0) {
            alert('请输入有效的身高和体重！');
            return;
        }

        const heightInMeters = height / 100;
        const bmi = weight / (heightInMeters * heightInMeters);
        const bmiValue = bmi.toFixed(1);

        let status, statusClass;
        if (bmi < 18.5) {
            status = '体重偏轻';
            statusClass = 'underweight';
        } else if (bmi < 24) {
            status = '体重正常';
            statusClass = 'normal';
        } else if (bmi < 28) {
            status = '体重偏胖';
            statusClass = 'overweight';
        } else {
            status = '肥胖';
            statusClass = 'obese';
        }

        document.getElementById('bmi-value').textContent = bmiValue;
        const statusEl = document.getElementById('bmi-status');
        statusEl.textContent = status;
        statusEl.className = 'result-status ' + statusClass;
        document.getElementById('bmi-result').style.display = 'block';
    }
};

// ===== 房贷计算器 =====
const MortgageCalculator = {
    init() {
        document.getElementById('mortgage-calc').addEventListener('click', () => this.calculate());
    },

    calculate() {
        const amount = parseFloat(document.getElementById('loan-amount').value) * 10000; // 万元转元
        const years = parseInt(document.getElementById('loan-years').value);
        const rate = parseFloat(document.getElementById('loan-rate').value) / 100;
        const repayType = document.querySelector('input[name="repay-type"]:checked').value;

        if (!amount || !years || !rate) {
            alert('请填写完整的贷款信息！');
            return;
        }

        const months = years * 12;
        const monthlyRate = rate / 12;

        let monthlyPayment, totalPayment, totalInterest;

        if (repayType === 'equal-payment') {
            // 等额本息
            monthlyPayment = amount * monthlyRate * Math.pow(1 + monthlyRate, months) / 
                           (Math.pow(1 + monthlyRate, months) - 1);
            totalPayment = monthlyPayment * months;
            totalInterest = totalPayment - amount;
            
            document.getElementById('monthly-payment').textContent = this.formatMoney(monthlyPayment);
        } else {
            // 等额本金
            const monthlyPrincipal = amount / months;
            const firstMonthInterest = amount * monthlyRate;
            const firstMonthPayment = monthlyPrincipal + firstMonthInterest;
            
            totalInterest = 0;
            let remainingPrincipal = amount;
            for (let i = 0; i < months; i++) {
                totalInterest += remainingPrincipal * monthlyRate;
                remainingPrincipal -= monthlyPrincipal;
            }
            totalPayment = amount + totalInterest;
            const lastMonthPayment = monthlyPrincipal + (monthlyPrincipal * monthlyRate);
            
            document.getElementById('monthly-payment').textContent = 
                `${this.formatMoney(firstMonthPayment)} 递减至 ${this.formatMoney(lastMonthPayment)}`;
        }

        document.getElementById('total-interest').textContent = this.formatMoney(totalInterest);
        document.getElementById('total-payment').textContent = this.formatMoney(totalPayment);
        document.getElementById('mortgage-result').style.display = 'block';
    },

    formatMoney(num) {
        return '¥' + num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
};

// ===== 复利计算器 =====
const CompoundCalculator = {
    init() {
        document.getElementById('compound-calc').addEventListener('click', () => this.calculate());
    },

    calculate() {
        const principal = parseFloat(document.getElementById('principal').value) || 0;
        const monthlyInvest = parseFloat(document.getElementById('monthly-invest').value) || 0;
        const annualRate = parseFloat(document.getElementById('annual-rate').value) / 100;
        const years = parseInt(document.getElementById('invest-years').value);

        if (!years || (!principal && !monthlyInvest)) {
            alert('请输入有效的投资信息！');
            return;
        }

        const months = years * 12;
        const monthlyRate = annualRate / 12;

        // 初始本金的复利
        const principalGrowth = principal * Math.pow(1 + monthlyRate, months);
        
        // 每月定投的复利 (年金终值)
        let investmentGrowth = 0;
        if (monthlyInvest > 0 && monthlyRate > 0) {
            investmentGrowth = monthlyInvest * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
        } else if (monthlyInvest > 0) {
            investmentGrowth = monthlyInvest * months;
        }

        const finalAmount = principalGrowth + investmentGrowth;
        const totalPrincipal = principal + (monthlyInvest * months);
        const totalProfit = finalAmount - totalPrincipal;

        document.getElementById('final-amount').textContent = this.formatMoney(finalAmount);
        document.getElementById('total-principal').textContent = this.formatMoney(totalPrincipal);
        document.getElementById('total-profit').textContent = this.formatMoney(totalProfit);
        document.getElementById('compound-result').style.display = 'block';
    },

    formatMoney(num) {
        return '¥' + num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
};

// ===== 日期计算器 =====
const DateCalculator = {
    init() {
        // 日期计算标签切换
        document.querySelectorAll('.date-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.dateTab;
                document.querySelectorAll('.date-tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.querySelectorAll('.date-tab-content').forEach(c => c.classList.remove('active'));
                document.getElementById(tabId === 'diff' ? 'date-diff' : 'date-add').classList.add('active');
            });
        });

        // 设置默认日期为今天
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date-start').value = today;
        document.getElementById('date-end').value = today;
        document.getElementById('date-base').value = today;

        // 绑定计算按钮
        document.getElementById('date-diff-calc').addEventListener('click', () => this.calculateDiff());
        document.getElementById('date-add-calc').addEventListener('click', () => this.calculateAdd());
    },

    calculateDiff() {
        const start = new Date(document.getElementById('date-start').value);
        const end = new Date(document.getElementById('date-end').value);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            alert('请选择有效的日期！');
            return;
        }

        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // 计算年月日
        let years = end.getFullYear() - start.getFullYear();
        let months = end.getMonth() - start.getMonth();
        let days = end.getDate() - start.getDate();

        if (days < 0) {
            months--;
            const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
            days += prevMonth.getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }

        let detail = '';
        if (years > 0) detail += `${years}年 `;
        if (months > 0) detail += `${months}个月 `;
        if (days > 0 || (!years && !months)) detail += `${days}天`;

        document.getElementById('diff-days').textContent = `${diffDays} 天`;
        document.getElementById('diff-detail').textContent = `相差：${detail.trim()}`;
        document.getElementById('date-diff-result').style.display = 'block';
    },

    calculateAdd() {
        const baseDate = new Date(document.getElementById('date-base').value);
        const daysToAdd = parseInt(document.getElementById('days-add').value);

        if (isNaN(baseDate.getTime()) || isNaN(daysToAdd)) {
            alert('请输入有效的日期和天数！');
            return;
        }

        const resultDate = new Date(baseDate);
        resultDate.setDate(resultDate.getDate() + daysToAdd);

        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const dateStr = resultDate.toISOString().split('T')[0];
        const weekday = weekdays[resultDate.getDay()];

        document.getElementById('add-result').textContent = dateStr;
        document.getElementById('add-weekday').textContent = weekday;
        document.getElementById('date-add-result').style.display = 'block';
    }
};

// ===== 初始化所有计算器 =====
document.addEventListener('DOMContentLoaded', () => {
    ScientificCalculator.init();
    BMICalculator.init();
    MortgageCalculator.init();
    CompoundCalculator.init();
    DateCalculator.init();
});
