import React from 'react';
import '../styles/header.css';

function Header({ onExport, isExporting, userPlan, onShowPricing }) {
  return (
    <header className="app-header">
      <div className="logo">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="8" fill="#4F46E5"/>
          <path d="M8 12h16M8 16h12M8 20h8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <span>简历生成器</span>
      </div>
      
      <div className="header-actions">
        <div className="plan-badge" data-plan={userPlan}>
          {userPlan === 'free' ? '基础版' : userPlan === 'pro' ? '专业版' : '企业版'}
        </div>
        
        {userPlan === 'free' && (
          <button className="upgrade-btn" onClick={onShowPricing}>
            ⚡ 升级到专业版
          </button>
        )}
        
        <button 
          className="export-btn"
          onClick={onExport}
          disabled={isExporting}
        >
          {isExporting ? '导出中...' : '📄 导出PDF'}
        </button>
      </div>
    </header>
  );
}

export default Header;
