const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3525;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// BMI计算
app.post('/api/calculate/bmi', (req, res) => {
  const { height, weight } = req.body;
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  let status = '';
  if (bmi < 18.5) status = '偏瘦';
  else if (bmi < 24) status = '正常';
  else if (bmi < 28) status = '偏胖';
  else status = '肥胖';
  res.json({ bmi: bmi.toFixed(1), status });
});

// 房贷计算
app.post('/api/calculate/mortgage', (req, res) => {
  const { amount, years, rate } = req.body;
  const monthlyRate = rate / 100 / 12;
  const months = years * 12;
  const monthlyPayment = amount * monthlyRate * Math.pow(1 + monthlyRate, months) / 
    (Math.pow(1 + monthlyRate, months) - 1);
  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - amount;
  res.json({ 
    monthlyPayment: monthlyPayment.toFixed(2),
    totalPayment: totalPayment.toFixed(2),
    totalInterest: totalInterest.toFixed(2)
  });
});

// 复利计算
app.post('/api/calculate/compound', (req, res) => {
  const { principal, rate, years, monthly } = req.body;
  let total = principal * Math.pow(1 + rate / 100, years);
  if (monthly) {
    const monthlyRate = rate / 100 / 12;
    const months = years * 12;
    total += monthly * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
  }
  const interest = total - principal - (monthly || 0) * years * 12;
  res.json({ total: total.toFixed(2), interest: interest.toFixed(2) });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`🧮 计算器大全运行在 http://localhost:${PORT}`));
