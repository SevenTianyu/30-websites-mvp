import React from 'react';
import '../styles/preview.css';
import ModernTemplate from '../templates/ModernTemplate';
import ClassicTemplate from '../templates/ClassicTemplate';
import CreativeTemplate from '../templates/CreativeTemplate';
import TechTemplate from '../templates/TechTemplate';
import ExecutiveTemplate from '../templates/ExecutiveTemplate';

const templates = {
  modern: ModernTemplate,
  classic: ClassicTemplate,
  creative: CreativeTemplate,
  tech: TechTemplate,
  executive: ExecutiveTemplate
};

function Preview({ data, template }) {
  const TemplateComponent = templates[template] || ModernTemplate;
  
  return (
    <div className="preview-container">
      <div className="preview-toolbar">
        <span className="preview-label">实时预览</span>
        <div className="zoom-controls">
          <span>A4 纸张尺寸</span>
        </div>
      </div>
      
      <div className="preview-wrapper">
        <div id="resume-preview" className="resume-preview">
          <TemplateComponent data={data} />
        </div>
      </div>
    </div>
  );
}

export default Preview;
