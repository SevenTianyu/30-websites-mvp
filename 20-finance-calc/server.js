/**
 * 理财计算器大全 - Express服务器
 * 端口: 3520
 */

const express = require('express');
const path = require('path');

const app = express();
const PORT = 3520;

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));

// 解析JSON请求体
app.use(express.json());

// 首页
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 房贷计算器API
app.post('/api/mortgage', (req, res) => {
  const { loanAmount, loanTerm, interestRate, repaymentType } = req.body;
  
  const principal = parseFloat(loanAmount);
  const months = parseInt(loanTerm) * 12;
  const monthlyRate = parseFloat(interestRate) / 100 / 12;
  
  let result = {};
  
  if (repaymentType === 'equal_payment') {
    // 等额本息
    const monthlyPayment = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
                          (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = monthlyPayment * months;
    const totalInterest = totalPayment - principal;
    
    result = {
      monthlyPayment: monthlyPayment.toFixed(2),
      totalPayment: totalPayment.toFixed(2),
      totalInterest: totalInterest.toFixed(2),
      months: months
    };
  } else {
    // 等额本金
    const monthlyPrincipal = principal / months;
    let totalInterest = 0;
    let firstMonthPayment = 0;
    const schedule = [];
    
    for (let i = 0; i < months; i++) {
      const interest = (principal - monthlyPrincipal * i) * monthlyRate;
      const payment = monthlyPrincipal + interest;
      totalInterest += interest;
      
      if (i === 0) firstMonthPayment = payment;
      
      schedule.push({
        month: i + 1,
        payment: payment.toFixed(2),
        principal: monthlyPrincipal.toFixed(2),
        interest: interest.toFixed(2),
        remaining: (principal - monthlyPrincipal * (i + 1)).toFixed(2)
      });
    }
    
    result = {
      firstMonthPayment: firstMonthPayment.toFixed(2),
      monthlyDecrease: (monthlyPrincipal * monthlyRate).toFixed(2),
      totalPayment: (principal + totalInterest).toFixed(2),
      totalInterest: totalInterest.toFixed(2),
      months: months,
      schedule: schedule.slice(0, 12) // 返回前12个月明细
    };
  }
  
  res.json({ success: true, data: result });
});

// 复利计算器API
app.post('/api/compound', (req, res) => {
  const { principal, monthlyContribution, annualRate, years, compoundFrequency } = req.body;
  
  const P = parseFloat(principal);
  const PMT = parseFloat(monthlyContribution);
  const r = parseFloat(annualRate) / 100;
  const t = parseInt(years);
  const n = parseInt(compoundFrequency);
  
  // 复利计算
  const futureValue = P * Math.pow(1 + r / n, n * t) + 
                     PMT * 12 * ((Math.pow(1 + r / n, n * t) - 1) / (r / n));
  
  const totalContribution = P + PMT * 12 * t;
  const totalInterest = futureValue - totalContribution;
  
  // 生成年度增长表
  const yearlyData = [];
  for (let year = 0; year <= t; year++) {
    const fv = P * Math.pow(1 + r / n, n * year) + 
               PMT * 12 * ((Math.pow(1 + r / n, n * year) - 1) / (r / n));
    yearlyData.push({
      year: year,
      value: fv.toFixed(2),
      contribution: (P + PMT * 12 * year).toFixed(2),
      interest: (fv - P - PMT * 12 * year).toFixed(2)
    });
  }
  
  res.json({
    success: true,
    data: {
      futureValue: futureValue.toFixed(2),
      totalContribution: totalContribution.toFixed(2),
      totalInterest: totalInterest.toFixed(2),
      yearlyData: yearlyData
    }
  });
});

// 退休规划计算器API
app.post('/api/retirement', (req, res) => {
  const { currentAge, retirementAge, lifeExpectancy, monthlyExpense, 
          currentSavings, monthlyContribution, expectedReturn, inflationRate } = req.body;
  
  const yearsToRetirement = parseInt(retirementAge) - parseInt(currentAge);
  const retirementYears = parseInt(lifeExpectancy) - parseInt(retirementAge);
  const monthlyExp = parseFloat(monthlyExpense);
  const savings = parseFloat(currentSavings);
  const contribution = parseFloat(monthlyContribution);
  const returnRate = parseFloat(expectedReturn) / 100;
  const inflation = parseFloat(inflationRate) / 100;
  
  // 计算退休时需要的目标金额（考虑通胀）
  const futureMonthlyExpense = monthlyExp * Math.pow(1 + inflation, yearsToRetirement);
  const targetAmount = futureMonthlyExpense * 12 * retirementYears * 0.8;
  
  // 计算当前储蓄路径能否达到目标
  const projectedSavings = savings * Math.pow(1 + returnRate, yearsToRetirement) + 
                          contribution * 12 * ((Math.pow(1 + returnRate, yearsToRetirement) - 1) / returnRate);
  
  const gap = targetAmount - projectedSavings;
  const additionalMonthlyNeeded = gap > 0 ? 
    (gap * returnRate / 12) / (Math.pow(1 + returnRate / 12, yearsToRetirement * 12) - 1) : 0;
  
  res.json({
    success: true,
    data: {
      yearsToRetirement: yearsToRetirement,
      retirementYears: retirementYears,
      targetAmount: targetAmount.toFixed(2),
      projectedSavings: projectedSavings.toFixed(2),
      gap: gap.toFixed(2),
      additionalMonthlyNeeded: additionalMonthlyNeeded.toFixed(2),
      futureMonthlyExpense: futureMonthlyExpense.toFixed(2),
      onTrack: projectedSavings >= targetAmount
    }
  });
});

// 投资收益率计算器API
app.post('/api/investment', (req, res) => {
  const { initialInvestment, finalValue, years, dividends } = req.body;
  
  const initial = parseFloat(initialInvestment);
  const final = parseFloat(finalValue);
  const t = parseInt(years);
  const div = parseFloat(dividends || 0);
  
  // 总收益率
  const totalReturn = ((final + div - initial) / initial) * 100;
  
  // 年化收益率 (CAGR)
  const cagr = (Math.pow(final / initial, 1 / t) - 1) * 100;
  
  // 简单年化收益率
  const simpleAnnual = totalReturn / t;
  
  res.json({
    success: true,
    data: {
      totalReturn: totalReturn.toFixed(2),
      totalReturnAmount: (final + div - initial).toFixed(2),
      cagr: cagr.toFixed(2),
      simpleAnnualReturn: simpleAnnual.toFixed(2),
      initialInvestment: initial.toFixed(2),
      finalValue: final.toFixed(2),
      totalDividends: div.toFixed(2)
    }
  });
});

// 税务计算器API
app.post('/api/tax', (req, res) => {
  const { income, deductions, insurance, specialDeductions, year } = req.body;
  
  const monthlyIncome = parseFloat(income);
  const monthlyDeductions = parseFloat(deductions || 0);
  const monthlyInsurance = parseFloat(insurance || 0);
  const monthlySpecial = parseFloat(specialDeductions || 0);
  
  // 个税起征点
  const threshold = 5000;
  
  // 应纳税所得额
  const taxableIncome = Math.max(0, monthlyIncome - threshold - monthlyInsurance - monthlySpecial);
  
  // 2024年个税累进税率表
  let taxRate = 0;
  let quickDeduction = 0;
  
  if (taxableIncome <= 3000) {
    taxRate = 0.03;
    quickDeduction = 0;
  } else if (taxableIncome <= 12000) {
    taxRate = 0.10;
    quickDeduction = 210;
  } else if (taxableIncome <= 25000) {
    taxRate = 0.20;
    quickDeduction = 1410;
  } else if (taxableIncome <= 35000) {
    taxRate = 0.25;
    quickDeduction = 2660;
  } else if (taxableIncome <= 55000) {
    taxRate = 0.30;
    quickDeduction = 4410;
  } else if (taxableIncome <= 80000) {
    taxRate = 0.35;
    quickDeduction = 7160;
  } else {
    taxRate = 0.45;
    quickDeduction = 15160;
  }
  
  const monthlyTax = taxableIncome * taxRate - quickDeduction;
  const annualTax = monthlyTax * 12;
  const annualIncome = monthlyIncome * 12;
  const takeHomeMonthly = monthlyIncome - monthlyTax - monthlyInsurance;
  const takeHomeAnnual = takeHomeMonthly * 12;
  const effectiveTaxRate = (monthlyTax / monthlyIncome) * 100;
  
  res.json({
    success: true,
    data: {
      monthlyIncome: monthlyIncome.toFixed(2),
      monthlyTax: monthlyTax.toFixed(2),
      annualTax: annualTax.toFixed(2),
      takeHomeMonthly: takeHomeMonthly.toFixed(2),
      takeHomeAnnual: takeHomeAnnual.toFixed(2),
      effectiveTaxRate: effectiveTaxRate.toFixed(2),
      taxBracket: (taxRate * 100).toFixed(0) + '%',
      taxableIncome: taxableIncome.toFixed(2)
    }
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 理财计算器大全服务器已启动`);
  console.log(`📊 访问地址: http://localhost:${PORT}`);
  console.log(`💰 包含功能: 房贷/复利/退休/投资/税务计算器`);
});

module.exports = app;
