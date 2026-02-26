// 简历数据模型
const resumeData = {
    template: 'modern',
    personal: {
        name: '',
        title: '',
        phone: '',
        email: '',
        location: '',
        summary: ''
    },
    experience: [],
    education: [],
    skills: []
};

// 默认示例数据
const defaultData = {
    template: 'modern',
    personal: {
        name: '张三',
        title: '高级前端工程师',
        phone: '138-0000-0000',
        email: 'zhangsan@example.com',
        location: '北京市',
        summary: '拥有5年前端开发经验，专注于React和Vue生态。热衷于构建高性能、用户友好的Web应用。具有良好的团队协作能力和项目管理经验。'
    },
    experience: [
        {
            id: 1,
            company: '科技创新有限公司',
            position: '高级前端工程师',
            start: '2021.03',
            end: '至今',
            description: '• 负责公司核心产品的前端架构设计和开发\n• 带领5人前端团队，优化开发流程，提升团队效率40%\n• 主导性能优化项目，页面加载速度提升60%'
        },
        {
            id: 2,
            company: '互联网科技有限公司',
            position: '前端工程师',
            start: '2019.07',
            end: '2021.02',
            description: '• 参与电商平台前端开发，负责订单管理模块\n• 实现响应式设计，支持多端适配\n• 编写技术文档，进行代码Review'
        }
    ],
    education: [
        {
            id: 1,
            school: '北京大学',
            degree: '计算机科学与技术 学士',
            start: '2015.09',
            end: '2019.06'
        }
    ],
    skills: ['JavaScript', 'React', 'Vue.js', 'TypeScript', 'Node.js', 'Webpack', 'Git', 'CSS3']
};

// 初始化
function init() {
    loadDefaultData();
    bindEvents();
    renderResume();
}

// 加载默认数据
function loadDefaultData() {
    Object.assign(resumeData, defaultData);
    
    // 填充表单
    document.getElementById('name').value = resumeData.personal.name;
    document.getElementById('title').value = resumeData.personal.title;
    document.getElementById('phone').value = resumeData.personal.phone;
    document.getElementById('email').value = resumeData.personal.email;
    document.getElementById('location').value = resumeData.personal.location;
    document.getElementById('summary').value = resumeData.personal.summary;
    
    renderExperienceList();
    renderEducationList();
    renderSkillsList();
}

// 绑定事件
function bindEvents() {
    // 个人信息输入事件
    ['name', 'title', 'phone', 'email', 'location', 'summary'].forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', (e) => {
                resumeData.personal[id] = e.target.value;
                renderResume();
            });
        }
    });
    
    // 模板选择
    document.querySelectorAll('.template-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            resumeData.template = card.dataset.template;
            renderResume();
        });
    });
    
    // 添加工作经历
    document.getElementById('addExperience').addEventListener('click', () => {
        openModal('experienceModal');
    });
    
    // 添加教育背景
    document.getElementById('addEducation').addEventListener('click', () => {
        openModal('educationModal');
    });
    
    // 添加技能
    document.getElementById('addSkill').addEventListener('click', () => {
        const skill = prompt('请输入技能名称:');
        if (skill && skill.trim()) {
            resumeData.skills.push(skill.trim());
            renderSkillsList();
            renderResume();
        }
    });
    
    // 弹窗事件
    document.getElementById('saveExperience').addEventListener('click', saveExperience);
    document.getElementById('cancelExperience').addEventListener('click', () => closeModal('experienceModal'));
    document.getElementById('saveEducation').addEventListener('click', saveEducation);
    document.getElementById('cancelEducation').addEventListener('click', () => closeModal('educationModal'));
    
    // 重置按钮
    document.getElementById('resetBtn').addEventListener('click', () => {
        if (confirm('确定要重置所有数据吗？')) {
            resumeData.personal = { name: '', title: '', phone: '', email: '', location: '', summary: '' };
            resumeData.experience = [];
            resumeData.education = [];
            resumeData.skills = [];
            
            document.getElementById('name').value = '';
            document.getElementById('title').value = '';
            document.getElementById('phone').value = '';
            document.getElementById('email').value = '';
            document.getElementById('location').value = '';
            document.getElementById('summary').value = '';
            
            renderExperienceList();
            renderEducationList();
            renderSkillsList();
            renderResume();
        }
    });
    
    // 导出PDF
    document.getElementById('exportPdf').addEventListener('click', exportPDF);
    
    // AI建议
    document.getElementById('getAiSuggestions').addEventListener('click', getAiSuggestions);
    
    // 点击弹窗外部关闭
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// 渲染简历
function renderResume() {
    const preview = document.getElementById('resumePreview');
    preview.className = `resume resume-${resumeData.template}`;
    
    const { personal, experience, education, skills } = resumeData;
    
    switch(resumeData.template) {
        case 'modern':
            preview.innerHTML = renderModernTemplate(personal, experience, education, skills);
            break;
        case 'classic':
            preview.innerHTML = renderClassicTemplate(personal, experience, education, skills);
            break;
        case 'creative':
            preview.innerHTML = renderCreativeTemplate(personal, experience, education, skills);
            break;
    }
}

// 现代模板
function renderModernTemplate(personal, experience, education, skills) {
    return `
        <div class="resume-sidebar">
            <h1 class="resume-name">${escapeHtml(personal.name) || '姓名'}</h1>
            <p class="resume-title">${escapeHtml(personal.title) || '职位'}</p>
            
            <div class="resume-section">
                <h3 class="resume-section-title">联系方式</h3>
                ${personal.phone ? `<div class="contact-item"><span class="contact-icon">📱</span>${escapeHtml(personal.phone)}</div>` : ''}
                ${personal.email ? `<div class="contact-item"><span class="contact-icon">✉️</span>${escapeHtml(personal.email)}</div>` : ''}
                ${personal.location ? `<div class="contact-item"><span class="contact-icon">📍</span>${escapeHtml(personal.location)}</div>` : ''}
            </div>
            
            ${skills.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">技能</h3>
                ${skills.map(s => `<span class="skill-item">${escapeHtml(s)}</span>`).join('')}
            </div>
            ` : ''}
        </div>
        
        <div class="resume-main">
            ${personal.summary ? `
            <div class="resume-section">
                <h3 class="resume-section-title">个人简介</h3>
                <p class="summary-text">${escapeHtml(personal.summary).replace(/\n/g, '<br>')}</p>
            </div>
            ` : ''}
            
            ${experience.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">工作经历</h3>
                ${experience.map(exp => `
                    <div class="experience-item">
                        <div class="experience-header">
                            <div>
                                <div class="experience-title">${escapeHtml(exp.position)}</div>
                                <div class="experience-company">${escapeHtml(exp.company)}</div>
                            </div>
                            <div class="experience-date">${escapeHtml(exp.start)} - ${escapeHtml(exp.end)}</div>
                        </div>
                        ${exp.description ? `<div class="experience-description">${escapeHtml(exp.description).replace(/\n/g, '<br>')}</div>` : ''}
                    </div>
                `).join('')}
            </div>
            ` : ''}
            
            ${education.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">教育背景</h3>
                ${education.map(edu => `
                    <div class="education-item">
                        <div class="experience-header">
                            <div>
                                <div class="education-title">${escapeHtml(edu.degree)}</div>
                                <div class="education-school">${escapeHtml(edu.school)}</div>
                            </div>
                            <div class="education-date">${escapeHtml(edu.start)} - ${escapeHtml(edu.end)}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            ` : ''}
        </div>
    `;
}

// 经典模板
function renderClassicTemplate(personal, experience, education, skills) {
    return `
        <div class="resume-header">
            <h1 class="resume-name">${escapeHtml(personal.name) || '姓名'}</h1>
            <p class="resume-title">${escapeHtml(personal.title) || '职位'}</p>
            <div class="resume-contact">
                ${personal.phone ? `<span>${escapeHtml(personal.phone)}</span>` : ''}
                ${personal.email ? `<span>${escapeHtml(personal.email)}</span>` : ''}
                ${personal.location ? `<span>${escapeHtml(personal.location)}</span>` : ''}
            </div>
        </div>
        
        <div class="resume-body">
            ${personal.summary ? `
            <div class="resume-section">
                <h3 class="resume-section-title">个人简介</h3>
                <p class="summary-text">${escapeHtml(personal.summary).replace(/\n/g, '<br>')}</p>
            </div>
            ` : ''}
            
            ${experience.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">工作经历</h3>
                ${experience.map(exp => `
                    <div class="experience-item">
                        <div class="experience-header">
                            <div>
                                <div class="experience-title">${escapeHtml(exp.position)}</div>
                                <div class="experience-company">${escapeHtml(exp.company)}</div>
                            </div>
                            <div class="experience-date">${escapeHtml(exp.start)} - ${escapeHtml(exp.end)}</div>
                        </div>
                        ${exp.description ? `<div class="experience-description">${escapeHtml(exp.description).replace(/\n/g, '<br>')}</div>` : ''}
                    </div>
                `).join('')}
            </div>
            ` : ''}
            
            ${education.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">教育背景</h3>
                ${education.map(edu => `
                    <div class="education-item">
                        <div class="education-header">
                            <div>
                                <div class="education-title">${escapeHtml(edu.degree)}</div>
                                <div class="education-school">${escapeHtml(edu.school)}</div>
                            </div>
                            <div class="education-date">${escapeHtml(edu.start)} - ${escapeHtml(edu.end)}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            ` : ''}
            
            ${skills.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">技能</h3>
                <div class="skills-container">
                    ${skills.map(s => `<span class="skill-item">${escapeHtml(s)}</span>`).join('')}
                </div>
            </div>
            ` : ''}
        </div>
    `;
}

// 创意模板
function renderCreativeTemplate(personal, experience, education, skills) {
    return `
        <div class="resume-accent"></div>
        
        <div class="resume-header">
            <h1 class="resume-name">${escapeHtml(personal.name) || '姓名'}</h1>
            <p class="resume-title">${escapeHtml(personal.title) || '职位'}</p>
            <div class="resume-contact">
                ${personal.phone ? `<span>📱 ${escapeHtml(personal.phone)}</span>` : ''}
                ${personal.email ? `<span>✉️ ${escapeHtml(personal.email)}</span>` : ''}
                ${personal.location ? `<span>📍 ${escapeHtml(personal.location)}</span>` : ''}
            </div>
        </div>
        
        <div class="resume-body">
            ${personal.summary ? `
            <div class="resume-section">
                <h3 class="resume-section-title">关于我</h3>
                <p class="summary-text">${escapeHtml(personal.summary).replace(/\n/g, '<br>')}</p>
            </div>
            ` : ''}
            
            ${experience.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">工作经历</h3>
                <div class="experience-grid">
                    ${experience.map(exp => `
                        <div class="experience-item">
                            <div class="experience-date">${escapeHtml(exp.start)} - ${escapeHtml(exp.end)}</div>
                            <div class="experience-content">
                                <h4>${escapeHtml(exp.position)}</h4>
                                <div class="company">${escapeHtml(exp.company)}</div>
                                ${exp.description ? `<div class="experience-description">${escapeHtml(exp.description).replace(/\n/g, '<br>')}</div>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            ` : ''}
            
            ${education.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">教育背景</h3>
                <div class="education-grid">
                    ${education.map(edu => `
                        <div class="education-item">
                            <div class="education-date">${escapeHtml(edu.start)} - ${escapeHtml(edu.end)}</div>
                            <div class="education-content">
                                <h4>${escapeHtml(edu.degree)}</h4>
                                <div class="school">${escapeHtml(edu.school)}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            ` : ''}
            
            ${skills.length > 0 ? `
            <div class="resume-section">
                <h3 class="resume-section-title">专业技能</h3>
                <div class="skills-container">
                    ${skills.map(s => `<span class="skill-item">${escapeHtml(s)}</span>`).join('')}
                </div>
            </div>
            ` : ''}
        </div>
    `;
}

// 渲染工作经历列表
function renderExperienceList() {
    const list = document.getElementById('experienceList');
    list.innerHTML = resumeData.experience.map(exp => `
        <div class="list-item" data-id="${exp.id}">
            <div class="list-item-content">
                <div class="list-item-title">${escapeHtml(exp.position)} @ ${escapeHtml(exp.company)}</div>
                <div class="list-item-subtitle">${escapeHtml(exp.start)} - ${escapeHtml(exp.end)}</div>
            </div>
            <div class="list-item-actions">
                <button class="btn-icon delete" onclick="deleteExperience(${exp.id})" title="删除">🗑️</button>
            </div>
        </div>
    `).join('');
}

// 渲染教育背景列表
function renderEducationList() {
    const list = document.getElementById('educationList');
    list.innerHTML = resumeData.education.map(edu => `
        <div class="list-item" data-id="${edu.id}">
            <div class="list-item-content">
                <div class="list-item-title">${escapeHtml(edu.degree)}</div>
                <div class="list-item-subtitle">${escapeHtml(edu.school)} · ${escapeHtml(edu.start)} - ${escapeHtml(edu.end)}</div>
            </div>
            <div class="list-item-actions">
                <button class="btn-icon delete" onclick="deleteEducation(${edu.id})" title="删除">🗑️</button>
            </div>
        </div>
    `).join('');
}

// 渲染技能列表
function renderSkillsList() {
    const list = document.getElementById('skillsList');
    list.innerHTML = resumeData.skills.map((skill, index) => `
        <span class="skill-tag">
            ${escapeHtml(skill)}
            <button onclick="deleteSkill(${index})" title="删除">×</button>
        </span>
    `).join('');
}

// 保存工作经历
function saveExperience() {
    const company = document.getElementById('expCompany').value.trim();
    const position = document.getElementById('expPosition').value.trim();
    const start = document.getElementById('expStart').value.trim();
    const end = document.getElementById('expEnd').value.trim();
    const description = document.getElementById('expDescription').value.trim();
    
    if (!company || !position) {
        alert('请填写公司和职位');
        return;
    }
    
    resumeData.experience.push({
        id: Date.now(),
        company,
        position,
        start: start || '开始时间',
        end: end || '至今',
        description
    });
    
    renderExperienceList();
    renderResume();
    closeModal('experienceModal');
    clearModal('experienceModal');
}

// 保存教育背景
function saveEducation() {
    const school = document.getElementById('eduSchool').value.trim();
    const degree = document.getElementById('eduDegree').value.trim();
    const start = document.getElementById('eduStart').value.trim();
    const end = document.getElementById('eduEnd').value.trim();
    
    if (!school || !degree) {
        alert('请填写学校和专业');
        return;
    }
    
    resumeData.education.push({
        id: Date.now(),
        school,
        degree,
        start: start || '开始时间',
        end: end || '毕业时间'
    });
    
    renderEducationList();
    renderResume();
    closeModal('educationModal');
    clearModal('educationModal');
}

// 删除工作经历
function deleteExperience(id) {
    resumeData.experience = resumeData.experience.filter(exp => exp.id !== id);
    renderExperienceList();
    renderResume();
}

// 删除教育背景
function deleteEducation(id) {
    resumeData.education = resumeData.education.filter(edu => edu.id !== id);
    renderEducationList();
    renderResume();
}

// 删除技能
function deleteSkill(index) {
    resumeData.skills.splice(index, 1);
    renderSkillsList();
    renderResume();
}

// 打开弹窗
function openModal(modalId) {
    document.getElementById(modalId).classList.add('show');
}

// 关闭弹窗
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// 清空弹窗输入
function clearModal(modalId) {
    document.querySelectorAll(`#${modalId} input, #${modalId} textarea`).forEach(input => {
        input.value = '';
    });
}

// 导出PDF
function exportPDF() {
    const element = document.getElementById('resumePreview');
    const opt = {
        margin: 0,
        filename: `${resumeData.personal.name || '简历'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2,
            useCORS: true,
            logging: false
        },
        jsPDF: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait' 
        }
    };
    
    html2pdf().set(opt).from(element).save();
}

// AI 优化建议
function getAiSuggestions() {
    const suggestionsContainer = document.getElementById('aiSuggestions');
    suggestionsContainer.innerHTML = '<div class="ai-loading">🤖 AI 正在分析中...</div>';
    suggestionsContainer.classList.add('show');
    
    // 模拟AI分析延迟
    setTimeout(() => {
        const suggestions = generateMockSuggestions();
        suggestionsContainer.innerHTML = suggestions.map(s => 
            `<div class="ai-suggestion-item">${s}</div>`
        ).join('');
    }, 1500);
}

// 生成模拟AI建议
function generateMockSuggestions() {
    const suggestions = [];
    
    // 根据当前内容生成建议
    if (!resumeData.personal.summary || resumeData.personal.summary.length < 50) {
        suggestions.push('💡 <strong>个人简介建议：</strong>建议添加更详细的个人简介，突出你的核心优势和职业目标。好的简介应该包含你的专业领域、主要成就和职业愿景。');
    }
    
    if (resumeData.experience.length === 0) {
        suggestions.push('💼 <strong>工作经历建议：</strong>工作经历是简历的核心部分。建议添加至少2-3段相关工作经历，使用STAR法则（情境-任务-行动-结果）来描述你的成就。');
    } else {
        const hasMetrics = resumeData.experience.some(exp => 
            exp.description && (exp.description.includes('%') || /\d+/.test(exp.description))
        );
        if (!hasMetrics) {
            suggestions.push('📊 <strong>数据量化建议：</strong>在工作经历中加入具体的数据指标会让简历更有说服力。例如："提升效率40%"、"管理10人团队"、"负责100万+用户的产品"。');
        }
    }
    
    if (resumeData.skills.length < 5) {
        suggestions.push('🛠️ <strong>技能建议：</strong>建议添加更多专业技能，包括编程语言、工具软件、软技能等。同时可以根据目标职位调整技能的优先级排序。');
    }
    
    if (resumeData.experience.length > 0) {
        const hasActionWords = resumeData.experience.some(exp => 
            exp.description && /负责|主导|带领|优化|提升|设计|开发|管理/.test(exp.description)
        );
        if (!hasActionWords) {
            suggestions.push('✨ <strong>动词使用建议：</strong>使用强有力的动词开头描述工作经历，如"主导"、"优化"、"设计"、"实现"等，避免使用"参与"、"协助"等被动词汇。');
        }
    }
    
    if (!resumeData.personal.title) {
        suggestions.push('🎯 <strong>职位目标建议：</strong>添加清晰的职位目标，让招聘者快速了解你的职业定位。例如："高级前端工程师"、"产品经理"等。');
    }
    
    if (suggestions.length === 0) {
        suggestions.push('✅ <strong>整体评价：</strong>你的简历结构完整，内容充实！建议定期更新最新的工作经历和技能，保持简历的时效性。');
    }
    
    return suggestions;
}

// HTML转义
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
