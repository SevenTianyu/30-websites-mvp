import React from 'react';
import '../styles/editor.css';

function Editor({ data, onChange }) {
  const handlePersonalChange = (field, value) => {
    onChange('personal', { ...data.personal, [field]: value });
  };

  const handleExperienceChange = (id, field, value) => {
    const newExperience = data.experience.map(exp => 
      exp.id === id ? { ...exp, [field]: value } : exp
    );
    onChange('experience', newExperience);
  };

  const addExperience = () => {
    const newExp = {
      id: Date.now(),
      company: '',
      position: '',
      duration: '',
      description: ''
    };
    onChange('experience', [...data.experience, newExp]);
  };

  const removeExperience = (id) => {
    onChange('experience', data.experience.filter(exp => exp.id !== id));
  };

  const handleEducationChange = (id, field, value) => {
    const newEducation = data.education.map(edu => 
      edu.id === id ? { ...edu, [field]: value } : edu
    );
    onChange('education', newEducation);
  };

  const addEducation = () => {
    const newEdu = {
      id: Date.now(),
      school: '',
      degree: '',
      duration: ''
    };
    onChange('education', [...data.education, newEdu]);
  };

  const removeEducation = (id) => {
    onChange('education', data.education.filter(edu => edu.id !== id));
  };

  const handleSkillsChange = (value) => {
    const skills = value.split(',').map(s => s.trim()).filter(s => s);
    onChange('skills', skills);
  };

  return (
    <div className="editor">
      <section className="editor-section">
        <h3>👤 个人信息</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>姓名</label>
            <input
              type="text"
              value={data.personal.name}
              onChange={(e) => handlePersonalChange('name', e.target.value)}
              placeholder="您的姓名"
            />
          </div>
          <div className="form-group">
            <label>职位</label>
            <input
              type="text"
              value={data.personal.title}
              onChange={(e) => handlePersonalChange('title', e.target.value)}
              placeholder="目标职位"
            />
          </div>
          <div className="form-group">
            <label>邮箱</label>
            <input
              type="email"
              value={data.personal.email}
              onChange={(e) => handlePersonalChange('email', e.target.value)}
              placeholder="your@email.com"
            />
          </div>
          <div className="form-group">
            <label>电话</label>
            <input
              type="tel"
              value={data.personal.phone}
              onChange={(e) => handlePersonalChange('phone', e.target.value)}
              placeholder="138-0000-0000"
            />
          </div>
          <div className="form-group">
            <label>地点</label>
            <input
              type="text"
              value={data.personal.location}
              onChange={(e) => handlePersonalChange('location', e.target.value)}
              placeholder="城市"
            />
          </div>
          <div className="form-group">
            <label>个人网站/LinkedIn</label>
            <input
              type="text"
              value={data.personal.website}
              onChange={(e) => handlePersonalChange('website', e.target.value)}
              placeholder="linkedin.com/in/..."
            />
          </div>
        </div>
      </section>

      <section className="editor-section">
        <h3>📝 个人简介</h3>
        <textarea
          value={data.summary}
          onChange={(e) => onChange('summary', e.target.value)}
          placeholder="简短介绍您的专业背景和核心优势..."
          rows={4}
        />
      </section>

      <section className="editor-section">
        <h3>💼 工作经历</h3>
        {data.experience.map((exp, index) => (
          <div key={exp.id} className="list-item">
            <div className="item-header">
              <span>工作经历 {index + 1}</span>
              <button 
                className="remove-btn"
                onClick={() => removeExperience(exp.id)}
              >
                删除
              </button>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label>公司</label>
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)}
                  placeholder="公司名称"
                />
              </div>
              <div className="form-group">
                <label>职位</label>
                <input
                  type="text"
                  value={exp.position}
                  onChange={(e) => handleExperienceChange(exp.id, 'position', e.target.value)}
                  placeholder="您的职位"
                />
              </div>
              <div className="form-group full-width">
                <label>时间段</label>
                <input
                  type="text"
                  value={exp.duration}
                  onChange={(e) => handleExperienceChange(exp.id, 'duration', e.target.value)}
                  placeholder="2020.01 - 2023.06"
                />
              </div>
              <div className="form-group full-width">
                <label>工作描述</label>
                <textarea
                  value={exp.description}
                  onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)}
                  placeholder="描述您的工作职责和成就..."
                  rows={4}
                />
              </div>
            </div>
          </div>
        ))}
        <button className="add-btn" onClick={addExperience}>
          + 添加工作经历
        </button>
      </section>

      <section className="editor-section">
        <h3>🎓 教育经历</h3>
        {data.education.map((edu, index) => (
          <div key={edu.id} className="list-item">
            <div className="item-header">
              <span>教育经历 {index + 1}</span>
              <button 
                className="remove-btn"
                onClick={() => removeEducation(edu.id)}
              >
                删除
              </button>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label>学校</label>
                <input
                  type="text"
                  value={edu.school}
                  onChange={(e) => handleEducationChange(edu.id, 'school', e.target.value)}
                  placeholder="学校名称"
                />
              </div>
              <div className="form-group">
                <label>学位</label>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => handleEducationChange(edu.id, 'degree', e.target.value)}
                  placeholder="学士/硕士/博士"
                />
              </div>
              <div className="form-group full-width">
                <label>时间段</label>
                <input
                  type="text"
                  value={edu.duration}
                  onChange={(e) => handleEducationChange(edu.id, 'duration', e.target.value)}
                  placeholder="2016.09 - 2020.06"
                />
              </div>
            </div>
          </div>
        ))}
        <button className="add-btn" onClick={addEducation}>
          + 添加教育经历
        </button>
      </section>

      <section className="editor-section">
        <h3>🎯 技能专长</h3>
        <textarea
          value={data.skills.join(', ')}
          onChange={(e) => handleSkillsChange(e.target.value)}
          placeholder="输入技能，用逗号分隔：项目管理, 数据分析, ..."
          rows={3}
        />
      </section>
    </div>
  );
}

export default Editor;
