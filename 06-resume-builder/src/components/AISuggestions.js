import React, { useState, useEffect } from 'react';
import '../styles/ai-suggestions.css';

function AISuggestions({ resumeData, userPlan, onUpgrade }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  const analyzeResume = async () => {
    if (userPlan === 'free') {
      onUpgrade();
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/ai-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData })
      });
      
      const data = await response.json();
      if (data.success) {
        setSuggestions(data.suggestions);
        setAnalyzed(true);
      }
    } catch (error) {
      // 如果API失败，使用默认建议
      setSuggestions([
        {
          section: 'summary',
          type: 'improvement',
          message: '建议在个人简介中加入更多量化成就',
          priority: 'high'
        },
        {
          section: 'experience',
          type: 'keyword',
          message: '检测到缺少行业关键词：项目管理',
          priority: 'medium'
        }
      ]);
      setAnalyzed(true);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'improvement': return '改进建议';
      case 'keyword': return '关键词优化';
      case 'ats': return 'ATS优化';
      case 'format': return '格式建议';
      default: return '建议';
    }
  };

  if (userPlan === 'free') {
    return (
      <div className="ai-suggestions">
        <div className="upgrade-prompt">
          <div className="upgrade-icon">🤖</div>
          <h3>AI智能优化</h3>
          <p>升级到专业版，解锁AI智能分析功能：</p>
          <ul>
            <li>✨ 智能内容优化建议</li>
            <li>🎯 关键词匹配分析</li>
            <li>📊 竞争力评估报告</li>
            <li>💡 个性化改进方案</li>
          </ul>
          <button className="upgrade-btn" onClick={onUpgrade}>
            升级到专业版 ¥29/月
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-suggestions">
      {!analyzed ? (
        <div className="analyze-prompt">
          <div className="ai-icon">🤖</div>
          <h3>AI简历分析</h3>
          <p>使用AI技术分析您的简历，获取个性化优化建议</p>
          <button 
            className="analyze-btn"
            onClick={analyzeResume}
            disabled={loading}
          >
            {loading ? '分析中...' : '开始分析'}
          </button>
        </div>
      ) : (
        <div className="suggestions-list">
          <div className="suggestions-header">
            <span>📝 优化建议 ({suggestions.length})</span>
            <button className="reanalyze-btn" onClick={analyzeResume}>
              🔄 重新分析
            </button>
          </div>
          
          {suggestions.map((suggestion, index) => (
            <div 
              key={index} 
              className={`suggestion-card priority-${suggestion.priority}`}
            >
              <div className="suggestion-header">
                <span className="priority-icon">
                  {getPriorityIcon(suggestion.priority)}
                </span>
                <span className="type-badge">
                  {getTypeLabel(suggestion.type)}
                </span>
              </div>
              <p className="suggestion-message">{ suggestion.message }</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AISuggestions;
