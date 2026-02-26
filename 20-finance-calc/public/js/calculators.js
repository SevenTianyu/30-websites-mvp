/**
 * 理财计算器大全 - 前端交互逻辑
 */

// 格式化货币
function formatCurrency(value) {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

// 格式化数字
function formatNumber(value, decimals = 2) {
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

// 显示加载状态
function showLoading(button) {
  button.dataset.originalText = button.textContent;
  button.innerHTML = '<span class="loading"></span> 计算中...';
  button.disabled = true;
}

// 隐藏加载状态
function hideLoading(button) {
  button.innerHTML = button.dataset.originalText;
  button.disabled = false;
}

// 显示错误信息
function showError(resultPanel, message) {
  resultPanel.innerHTML = `
    <div class="alert alert-error">
      ⚠️ ${message}
    </div>
  `;
  resultPanel.style.display = 'block';
}

// ============================================
// 房贷计算器
// ============================================
document.getElementById('mortgage-form')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const form = e.target;
  const resultPanel = document.getElementById('mortgage-result');
  const submitBtn = form.querySelector('button[type="submit"]');
  
  const data = {
    loanAmount: parseFloat(form.loanAmount.value) * 10000, // 万元转元
    loanTerm: parseInt(form.loanTerm.value),
    interestRate: parseFloat(form.interestRate.value),
    repaymentType: form.repaymentType.value
  };
  
  showLoading(submitBtn);
  
  try {
    const response = await fetch('/api/mortgage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (result.success) {
      const d = result.data;
      
      if (data.repaymentType === 'equal_payment') {
        // 等额本息
        resultPanel.innerHTML = `
          <h4 style="margin-bottom: 16px; color: var(--gray-800);">📊 计算结果 (等额本息)</h4>
          <div class="result-grid">
            <div class="result-item">
              <span class="result-label">每月还款</span>
              <span class="result-value highlight">${formatCurrency(d.monthlyPayment)}</span>
            </div>
            <div class="result-item">
              <span class="result-label">还款总额</span>
              <span class="result-value">${formatCurrency(d.totalPayment)}</span>
            </div>
            <div class="result-item">
              <span class="result-label">利息总额</span>
              <span class="result-value negative">${formatCurrency(d.totalInterest)}</span>
            </div>
            <div class="result-item">
              <span class="result-label">还款月数</span>
              <span class="result-value">${d.months} 月</span>
            </div>
          </div>
          <div class="result-note">
            💡 等额本息每月还款额固定，适合收入稳定的借款人。
          </div>
        `;
      } else {
        // 等额本金
        let tableRows = d.schedule.map(s => `
          <tr>
            <td>${s.month}</td>
            <td>${formatCurrency(s.payment)}</td>
            <td>${formatCurrency(s.principal)}</td>
            <td>${formatCurrency(s.interest)}</td>
            <td>${formatCurrency(Math.max(0, s.remaining))}</td>
          </tr>
        `).join('');
        
        resultPanel.innerHTML = `
          <h4 style="margin-bottom: 16px; color: var(--gray-800);">📊 计算结果 (等额本金)</h4>
          <div class="result-grid">
            <div class="result-item">
              <span class="result-label">首月还款</span>
              <span class="result-value highlight">${formatCurrency(d.firstMonthPayment)}</span>
            </div>
            <div class="result-item">
              <span class="result-label">每月递减</span>
              <span class="result-value">${formatCurrency(d.monthlyDecrease)}</span>
            </div>
            <div class="result-item">
              <span class="result-label">还款总额</span>
              <span class="result-value">${formatCurrency(d.totalPayment)}</span>
            </div>
            <div class="result-item">
              <span class="result-label">利息总额</span>
              <span class="result-value negative">${formatCurrency(d.totalInterest)}</span>
            </div>
          </div>
          <div style="margin-top: 20px;">
            <h5 style="font-size: 14px; margin-bottom: 10px; color: var(--gray-700);">还款明细 (前12个月)</h5>
            <div style="overflow-x: auto;">
              <table class="result-table">
                <thead>
                  <tr>
                    <th>月份</th>
                    <th>月供</th>
                    <th>本金</th>
                    <th>利息</th>
                    <th>剩余本金</th>
                  </tr>
                </thead>
                <tbody>${tableRows}</tbody>
              </table>
            </div>
          </div>
          <div class="result-note">
            💡 等额本金前期还款压力较大，但总利息较少，适合前期收入较高的人群。
          </div>
        `;
      }
      
      resultPanel.style.display = 'block';
      resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } catch (error) {
    showError(resultPanel, '计算失败，请检查输入数据');
  } finally {
    hideLoading(submitBtn);
  }
});

// ============================================
// 复利计算器
// ============================================
document.getElementById('compound-form')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const form = e.target;
  const resultPanel = document.getElementById('compound-result');
  const submitBtn = form.querySelector('button[type="submit"]');
  
  const data = {
    principal: parseFloat(form.principal.value),
    monthlyContribution: parseFloat(form.monthlyContribution.value),
    annualRate: parseFloat(form.annualRate.value),
    years: parseInt(form.years.value),
    compoundFrequency: parseInt(form.compoundFrequency.value)
  };
  
  showLoading(submitBtn);
  
  try {
    const response = await fetch('/api/compound', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (result.success) {
      const d = result.data;
      
      // 生成年度数据表格
      const yearlyRows = d.yearlyData.map(y => `
        <tr>
          <td>第${y.year}年</td>
          <td>${formatCurrency(y.value)}</td>
          <td>${formatCurrency(y.contribution)}</td>
          <td>${formatCurrency(y.interest)}</td>
        </tr>
      `).join('');
      
      resultPanel.innerHTML = `
        <h4 style="margin-bottom: 16px; color: var(--gray-800);">📈 复利计算结果</h4>
        <div class="result-grid">
          <div class="result-item">
            <span class="result-label">最终资产</span>
            <span class="result-value highlight">${formatCurrency(d.futureValue)}</span>
          </div>
          <div class="result-item">
            <span class="result-label">投入本金</span>
            <span class="result-value">${formatCurrency(d.totalContribution)}</span>
          </div>
          <div class="result-item">
            <span class="result-label">复利收益</span>
            <span class="result-value" style="color: var(--success);">${formatCurrency(d.totalInterest)}</span>
          </div>
          <div class="result-item">
            <span class="result-label">收益倍数</span>
            <span class="result-value">${(d.futureValue / d.totalContribution).toFixed(2)}x</span>
          </div>
        </div>
        <div style="margin-top: 20px;">
          <h5 style="font-size: 14px; margin-bottom: 10px; color: var(--gray-700);">资产增长明细</h5>
          <div style="overflow-x: auto; max-height: 300px; overflow-y: auto;">
            <table class="result-table">
              <thead>
                <tr>
                  <th>年份</th>
                  <th>总资产</th>
                  <th>累计投入</th>
                  <th>累计收益</th>
                </tr>
              </thead>
              <tbody>${yearlyRows}</tbody>
            </table>
          </div>
        </div>
        <div class="result-note">
          💡 复利被称为"世界第八大奇迹"，时间是复利最好的朋友。坚持长期投资，让时间为你创造价值！
        </div>
      `;
      
      resultPanel.style.display = 'block';
      resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } catch (error) {
    showError(resultPanel, '计算失败，请检查输入数据');
  } finally {
    hideLoading(submitBtn);
  }
});

// ============================================
// 退休规划计算器
// ============================================
document.getElementById('retirement-form')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const form = e.target;
  const resultPanel = document.getElementById('retirement-result');
  const submitBtn = form.querySelector('button[type="submit"]');
  
  const data = {
    currentAge: parseInt(form.currentAge.value),
    retirementAge: parseInt(form.retirementAge.value),
    lifeExpectancy: parseInt(form.lifeExpectancy.value),
    monthlyExpense: parseFloat(form.monthlyExpense.value),
    currentSavings: parseFloat(form.currentSavings.value),
    monthlyContribution: parseFloat(form.monthlyContribution.value),
    expectedReturn: parseFloat(form.expectedReturn.value),
    inflationRate: parseFloat(form.inflationRate.value)
  };
  
  showLoading(submitBtn);
  
  try {
    const response = await fetch('/api/retirement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (result.success) {
      const d = result.data;
      
      const onTrackStatus = d.onTrack 
        ? '<span style="color: var(--success);">✅ 退休规划达标</span>'
        : '<span style="color: var(--danger);">⚠️ 需要增加储蓄</span>';
      
      resultPanel.innerHTML = `
        <h4 style="margin-bottom: 16px; color: var(--gray-800);">🌴 退休规划分析 ${onTrackStatus}</h4>
        <div class="result-grid">
          <div class="result-item">
            <span class="result-label">距退休还有</span>
            <span class="result-value">${d.yearsToRetirement} 年</span>
          </div>
          <div class="result-item">
            <span class="result-label">退休后生活</span>
            <span class="result-value">${d.retirementYears} 年</span>
          </div>
          <div class="result-item">
            <span class="result-label">退休目标金额</span>
            <span class="result-value highlight">${formatCurrency(d.targetAmount)}</span>
          </div>
          <div class="result-item">
            <span class="result-label">预计储蓄</span>
            <span class="result-value ${d.onTrack ? '' : 'negative'}">${formatCurrency(d.projectedSavings)}</span>
          </div>
        </div>
        <div style="margin-top: 20px; padding: 20px; background: white; border-radius: var(--radius);">
          <div style="display: flex; justify-content: space-between; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid var(--gray-200);">
            <span>资金缺口/盈余:</span>
            <span style="font-weight: 700; color: ${parseFloat(d.gap) >= 0 ? 'var(--success)' : 'var(--danger)'};">
              ${parseFloat(d.gap) >= 0 ? '+' : ''}${formatCurrency(d.gap)}
            </span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
            <span>退休时月支出 (含通胀):</span>
            <span style="font-weight: 600;">${formatCurrency(d.futureMonthlyExpense)}</span>
          </div>
          ${!d.onTrack ? `
          <div style="display: flex; justify-content: space-between; padding: 15px; background: #fef3c7; border-radius: var(--radius-sm); margin-top: 10px;">
            <span>建议每月额外储蓄:</span>
            <span style="font-weight: 700; color: var(--danger);">${formatCurrency(d.additionalMonthlyNeeded)}</span>
          </div>
          ` : ''}
        </div>
        <div class="result-note">
          💡 退休规划建议：1) 尽早开始储蓄 2) 合理配置资产 3) 考虑通胀影响 4) 定期审视调整
        </div>
      `;
      
      resultPanel.style.display = 'block';
      resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } catch (error) {
    showError(resultPanel, '计算失败，请检查输入数据');
  } finally {
    hideLoading(submitBtn);
  }
});

// ============================================
// 投资收益率计算器
// ============================================
document.getElementById('investment-form')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const form = e.target;
  const resultPanel = document.getElementById('investment-result');
  const submitBtn = form.querySelector('button[type="submit"]');
  
  const data = {
    initialInvestment: parseFloat(form.initialInvestment.value),
    finalValue: parseFloat(form.finalValue.value),
    years: parseFloat(form.years.value),
    dividends: parseFloat(form.dividends.value) || 0
  };
  
  showLoading(submitBtn);
  
  try {
    const response = await fetch('/api/investment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (result.success) {
      const d = result.data;
      
      const returnColor = parseFloat(d.totalReturn) >= 0 ? 'var(--success)' : 'var(--danger)';
      
      resultPanel.innerHTML = `
        <h4 style="margin-bottom: 16px; color: var(--gray-800);">💹 投资收益分析</h4>
        <div class="result-grid">
          <div class="result-item">
            <span class="result-label">总收益率</span>
            <span class="result-value highlight" style="color: ${returnColor};">${d.totalReturn}%</span>
          </div>
          <div class="result-item">
            <span class="result-label">年化收益率 (CAGR)</span>
            <span class="result-value" style="color: ${returnColor};">${d.cagr}%</span>
          </div>
          <div class="result-item">
            <span class="result-label">收益金额</span>
            <span class="result-value" style="color: ${returnColor};">${formatCurrency(d.totalReturnAmount)}</span>
          </div>
          <div class="result-item">
            <span class="result-label">简单年化收益</span>
            <span class="result-value">${d.simpleAnnualReturn}%</span>
          </div>
        </div>
        <div style="margin-top: 20px; padding: 20px; background: white; border-radius: var(--radius);">
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--gray-200);">
            <span>初始投资:</span>
            <span style="font-weight: 600;">${formatCurrency(d.initialInvestment)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--gray-200);">
            <span>分红收入:</span>
            <span style="font-weight: 600; color: var(--success);">+${formatCurrency(d.totalDividends)}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>最终价值:</span>
            <span style="font-weight: 700;">${formatCurrency(d.finalValue)}</span>
          </div>
        </div>
        <div class="result-note">
          💡 CAGR (复合年均增长率) 是衡量投资表现最准确的指标，它考虑了复利效应和时间因素。
        </div>
      `;
      
      resultPanel.style.display = 'block';
      resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } catch (error) {
    showError(resultPanel, '计算失败，请检查输入数据');
  } finally {
    hideLoading(submitBtn);
  }
});

// ============================================
// 税务计算器
// ============================================
document.getElementById('tax-form')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const form = e.target;
  const resultPanel = document.getElementById('tax-result');
  const submitBtn = form.querySelector('button[type="submit"]');
  
  const data = {
    income: parseFloat(form.income.value),
    insurance: parseFloat(form.insurance.value) || 0,
    specialDeductions: parseFloat(form.specialDeductions.value) || 0
  };
  
  showLoading(submitBtn);
  
  try {
    const response = await fetch('/api/tax', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (result.success) {
      const d = result.data;
      
      resultPanel.innerHTML = `
        <h4 style="margin-bottom: 16px; color: var(--gray-800);">🧾 个税计算结果</h4>
        <div class="result-grid">
          <div class="result-item">
            <span class="result-label">税前月收入</span>
            <span class="result-value">${formatCurrency(d.monthlyIncome)}</span>
          </div>
          <div class="result-item">
            <span class="result-label">适用税率</span>
            <span class="result-value highlight">${d.taxBracket}</span>
          </div>
          <div class="result-item">
            <span class="result-label">每月个税</span>
            <span class="result-value negative">${formatCurrency(d.monthlyTax)}</span>
          </div>
          <div class="result-item">
            <span class="result-label">税后月收入</span>
            <span class="result-value" style="color: var(--success);">${formatCurrency(d.takeHomeMonthly)}</span>
          </div>
        </div>
        <div style="margin-top: 20px; padding: 20px; background: white; border-radius: var(--radius);">
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--gray-200);">
            <span>应纳税所得额:</span>
            <span style="font-weight: 600;">${formatCurrency(d.taxableIncome)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--gray-200);">
            <span>年缴个税:</span>
            <span style="font-weight: 600; color: var(--danger);">${formatCurrency(d.annualTax)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--gray-200);">
            <span>税后年收入:</span>
            <span style="font-weight: 600; color: var(--success);">${formatCurrency(d.takeHomeAnnual)}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>实际税负率:</span>
            <span style="font-weight: 700;">${d.effectiveTaxRate}%</span>
          </div>
        </div>
        <div class="result-note">
          💡 个税小知识：起征点5000元/月，专项附加扣除包括子女教育、继续教育、大病医疗、住房贷款利息、住房租金、赡养老人等。
        </div>
      `;
      
      resultPanel.style.display = 'block';
      resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } catch (error) {
    showError(resultPanel, '计算失败，请检查输入数据');
  } finally {
    hideLoading(submitBtn);
  }
});

// ============================================
// Smooth Scroll for Navigation
// ============================================
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
});

// ============================================
// Input Validation
// ============================================
document.querySelectorAll('input[type="number"]').forEach(input => {
  input.addEventListener('input', function() {
    if (this.value < 0) this.value = 0;
  });
});

console.log('💰 理财计算器大全已加载完成！');
