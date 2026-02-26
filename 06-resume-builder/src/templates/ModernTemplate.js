import React from 'react';
import './modern.css';

function ModernTemplate({ data }) {
  return (
    <div className="template-modern">
      <header className="resume-header">
        <h1>{data.personal.name}</h1>
        <p className="title">{data.personal.title}</p>
        
        <div className="contact-info">
          {data.personal.email && <span>📧 {data.personal.email}</span>}
          {data.personal.phone && <span>📱 {data.personal.phone}</span>}
          {data.personal.location && <span>📍 {data.personal.location}</span>}
          {data.personal.website && <span>🔗 {data.personal.website}</span>}
        </div>
      </header>

      <section className="resume-section">
        <h2>个人简介</h2>
        <p>{data.summary}</p>
      </section>

      <section className="resume-section">
        <h2>工作经历</h2>
        {data.experience.map(exp => (
          <div key={exp.id} className="experience-item">
            <div className="item-header">
              <h3>{exp.position}</h3>
              <span className="duration">{exp.duration}</span>
            </div>
            <p className="company">{exp.company}</p>
            <p className="description">{exp.description}</p>
          </div>
        ))}
      </section>

      <section className="resume-section">
        <h2>教育经历</h2>
        {data.education.map(edu => (
          <div key={edu.id} className="education-item">
            <div className="item-header">
              <h3>{edu.school}</h3>
              <span className="duration">{edu.duration}</span>
            </div>
            <p>{edu.degree}</p>
          </div>
        ))}
      </section>

      <section className="resume-section">
        <h2>技能专长</h2>
        <div className="skills-list">
          {data.skills.map((skill, index) => (
            <span key={index} className="skill-tag">{skill}</span>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ModernTemplate;
