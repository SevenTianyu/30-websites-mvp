import React, { useState, useEffect } from 'react';
import '../styles/template-selector.css';

function TemplateSelector({ selected, onSelect, userPlan, onUpgrade }) {
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    fetch('/api/templates')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setTemplates(data.templates);
        }
      })
      .catch(err => {
        // 如果API失败，使用默认模板
        setTemplates([
          { id: 'modern', name: '现代简约', category: 'free', description: '简洁大方的现代风格' },
          { id: 'classic', name: '经典专业', category: 'free', description: '传统专业格式' },
          { id: 'creative', name: '创意设计', category: 'premium', description: '独特的视觉设计' },
          { id: 'tech', name: '科技感', category: 'premium', description: '专为IT从业者设计' },
          { id: 'executive', name: '高管精英', category: 'premium', description: '高端商务风格' }
        ]);
      });
  }, []);

  const isLocked = (template) => {
    return template.category === 'premium' && userPlan === 'free';
  };

  const handleSelect = (template) => {
    if (isLocked(template)) {
      onUpgrade();
    } else {
      onSelect(template.id);
    }
  };

  return (
    <div className="template-selector">
      <h3>🎨 选择模板</h3>
      <div className="template-grid">
        {templates.map(template => (
          <div
            key={template.id}
            className={`template-card ${selected === template.id ? 'selected' : ''} ${isLocked(template) ? 'locked' : ''}`}
            onClick={() => handleSelect(template)}
          >
            <div className="template-preview" data-template={template.id}>
              <div className="preview-placeholder">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <rect width="40" height="40" rx="4" fill="#E5E7EB"/>
                  <line x1="8" y1="10" x2="32" y2="10" stroke="#9CA3AF" strokeWidth="2"/>
                  <line x1="8" y1="16" x2="28" y2="16" stroke="#9CA3AF" strokeWidth="2"/>
                  <line x1="8" y1="22" x2="24" y2="22" stroke="#9CA3AF" strokeWidth="2"/>
                  <line x1="8" y1="28" x2="20" y2="28" stroke="#9CA3AF" strokeWidth="2"/>
                </svg>
              </div>
              
              {isLocked(template) && (
                <div className="lock-overlay">
                  <span>🔒</span>
                </div>
              )}
              
              {selected === template.id && (
                <div className="selected-badge">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="8" fill="#10B981"/>
                    <path d="M5 8L7 10L11 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </div>
            
            <div className="template-info">
              <span className="template-name">{template.name}</span>
              <span className={`template-badge ${template.category}`}>
                {template.category === 'free' ? '免费' : '付费'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TemplateSelector;
