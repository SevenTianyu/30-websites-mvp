import React, { useState } from 'react';
import Header from './components/Header';
import Editor from './components/Editor';
import Preview from './components/Preview';
import TemplateSelector from './components/TemplateSelector';
import AISuggestions from './components/AISuggestions';
import ATSChecker from './components/ATSChecker';
import PricingModal from './components/PricingModal';
import './styles/app.css';

const defaultResumeData = {
  personal: {
    name: '张三',
    title: '高级产品经理',
    email: 'zhangsan@example.com',
    phone: '138-0000-0000',
    location: '北京市朝阳区',
    website: 'linkedin.com/in/zhangsan'
  },
  summary: '5年产品管理经验，擅长用户增长和数据分析。曾主导多个百万级用户产品从0到1的搭建过程，带领团队实现月活用户增长300%。',
  experience: [
    {
      id: 1,
      company: 'ABC科技有限公司',
      position: '高级产品经理',
      duration: '2021.03 - 至今',
      description: '• 负责公司核心产品的规划与迭代，DAU从50万增长至200万\n• 搭建用户增长体系，实现用户留存率提升40%\n• 带领10人产品团队，建立标准化产品流程'
    },
    {
      id: 2,
      company: 'XYZ互联网公司',
      position: '产品经理',
      duration: '2019.07 - 2021.02',
      description: '• 负责电商APP的产品设计，转化率提升25%\n• 推动A/B测试体系建立，优化决策效率\n• 协调研发、设计、运营等多部门协作'
    }
  ],
  education: [
    {
      id: 1,
      school: '北京大学',
      degree: '工商管理硕士',
      duration: '2017.09 - 2019.06'
    },
    {
      id: 2,
      school: '清华大学',
      degree: '计算机科学学士',
      duration: '2013.09 - 2017.06'
    }
  ],
  skills: ['产品规划', '用户研究', '数据分析', 'Axure', 'Figma', 'SQL', '项目管理', '敏捷开发']
};

function App() {
  const [resumeData, setResumeData] = useState(defaultResumeData);
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [showPricing, setShowPricing] = useState(false);
  const [userPlan, setUserPlan] = useState('free');
  const [activeTab, setActiveTab] = useState('edit'); // edit, ai, ats
  const [isExporting, setIsExporting] = useState(false);

  const updateResumeData = (section, data) => {
    setResumeData(prev => ({
      ...prev,
      [section]: data
    }));
  };

  const exportPDF = async () => {
    if (userPlan === 'free') {
      setShowPricing(true);
      return;
    }
    
    setIsExporting(true);
    try {
      const previewElement = document.getElementById('resume-preview');
      const html = previewElement.outerHTML;
      
      const response = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html, filename: `${resumeData.personal.name || 'resume'}.pdf` })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${resumeData.personal.name || 'resume'}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('导出失败:', error);
      alert('PDF导出失败，请重试');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="app">
      <Header 
        onExport={exportPDF} 
        isExporting={isExporting}
        userPlan={userPlan}
        onShowPricing={() => setShowPricing(true)}
      />
      
      <div className="main-container">
        <div className="sidebar">
          <TemplateSelector 
            selected={selectedTemplate}
            onSelect={setSelectedTemplate}
            userPlan={userPlan}
            onUpgrade={() => setShowPricing(true)}
          />
          
          <div className="tab-nav">
            <button 
              className={activeTab === 'edit' ? 'active' : ''}
              onClick={() => setActiveTab('edit')}
            >
              ✏️ 编辑
            </button>
            <button 
              className={activeTab === 'ai' ? 'active' : ''}
              onClick={() => setActiveTab('ai')}
            >
              🤖 AI优化
            </button>
            <button 
              className={activeTab === 'ats' ? 'active' : ''}
              onClick={() => setActiveTab('ats')}
            >
              ✅ ATS检测
            </button>
          </div>
          
          {activeTab === 'edit' && (
            <Editor 
              data={resumeData} 
              onChange={updateResumeData}
            />
          )}
          
          {activeTab === 'ai' && (
            <AISuggestions 
              resumeData={resumeData}
              userPlan={userPlan}
              onUpgrade={() => setShowPricing(true)}
            />
          )}
          
          {activeTab === 'ats' && (
            <ATSChecker 
              resumeData={resumeData}
              template={selectedTemplate}
            />
          )}
        </div>
        
        <div className="preview-area">
          <Preview 
            data={resumeData}
            template={selectedTemplate}
          />
        </div>
      </div>
      
      {showPricing && (
        <PricingModal 
          onClose={() => setShowPricing(false)}
          onSelectPlan={setUserPlan}
          currentPlan={userPlan}
        />
      )}
    </div>
  );
}

export default App;
