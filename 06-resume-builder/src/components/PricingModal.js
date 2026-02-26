import React, { useState, useEffect } from 'react';
import '../styles/pricing-modal.css';

function PricingModal({ onClose, onSelectPlan, currentPlan }) {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    fetch('/api/pricing')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setPlans(data.plans);
        }
      })
      .catch(() => {
        // 使用默认定价
        setPlans([
          {
            id: 'free',
            name: '基础版',
            price: 0,
            features: ['2个免费模板', '基础简历编辑', 'PDF导出', '基础ATS检测']
          },
          {
            id: 'pro',
            name: '专业版',
            price: 29,
            period: '月',
            popular: true,
            features: ['全部5个模板', '高级简历编辑', '无限PDF导出', '完整ATS检测', 'AI优化建议', '优先客服支持']
          },
          {
            id: 'enterprise',
            name: '企业版',
            price: 99,
            period: '月',
            features: ['专业版全部功能', '团队协作', '品牌定制', 'API接口', '专属客户经理']
          }
        ]);
      });
  }, []);

  return (
    <div className="pricing-modal-overlay" onClick={onClose}>
      <div className="pricing-modal" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>
        
        <div className="pricing-header">
          <h2>选择您的方案</h2>
          <p>选择最适合您需求的方案，随时可以升级或降级</p>
        </div>

        <div className="pricing-plans">
          {plans.map(plan => (
            <div 
              key={plan.id}
              className={`plan-card ${plan.popular ? 'popular' : ''} ${currentPlan === plan.id ? 'current' : ''}`}
            >
              {plan.popular && <div className="popular-badge">最受欢迎</div>}
              
              <h3>{plan.name}</h3>
              
              <div className="plan-price">
                <span className="currency">¥</span>
                <span className="amount">{plan.price}</span>
                {plan.period && <span className="period">/{plan.period}</span>}
              </div>

              <ul className="plan-features">
                {plan.features.map((feature, index) => (
                  <li key={index}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="8" fill="currentColor"/>
                      <path d="M5 8L7 10L11 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>

              <button 
                className={`select-plan-btn ${currentPlan === plan.id ? 'current' : ''}`}
                onClick={() => {
                  onSelectPlan(plan.id);
                  onClose();
                }}
                disabled={currentPlan === plan.id}
              >
                {currentPlan === plan.id ? '当前方案' : '选择方案'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PricingModal;
