/**
 * FormBuilder - 在线表单生成器
 * 功能：拖拽设计、多种字段类型、表单分享、数据收集
 */

class FormBuilder {
    constructor() {
        this.fields = [];
        this.selectedFieldId = null;
        this.formTitle = '未命名表单';
        this.formDesc = '点击编辑表单标题和描述...';
        this.responses = JSON.parse(localStorage.getItem('formResponses') || '[]');
        this.fieldCounter = 0;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadFromStorage();
        this.updateStats();
    }

    // 绑定事件
    bindEvents() {
        // 标签切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
            });
        });

        // 拖拽事件
        this.bindDragEvents();
    }

    // 绑定拖拽事件
    bindDragEvents() {
        // 字段项拖拽开始
        document.querySelectorAll('.field-item').forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('field-type', item.dataset.type);
                item.classList.add('dragging');
            });
            
            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
            });
        });

        // 画布拖拽区域
        const canvas = document.getElementById('form-canvas');
        
        canvas.addEventListener('dragover', (e) => {
            e.preventDefault();
            canvas.classList.add('drag-over');
        });

        canvas.addEventListener('dragleave', () => {
            canvas.classList.remove('drag-over');
        });

        canvas.addEventListener('drop', (e) => {
            e.preventDefault();
            canvas.classList.remove('drag-over');
            const fieldType = e.dataTransfer.getData('field-type');
            if (fieldType) {
                this.addField(fieldType);
            }
        });
    }

    // 切换标签页
    switchTab(tab) {
        // 更新按钮状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        // 更新内容显示
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tab}-tab`);
        });

        // 预览页需要刷新
        if (tab === 'preview') {
            this.renderPreview();
        }

        // 数据页需要刷新
        if (tab === 'responses') {
            this.renderResponses();
        }

        // 分享页需要更新链接
        if (tab === 'share') {
            this.updateShareLink();
        }
    }

    // 添加字段
    addField(type) {
        this.fieldCounter++;
        const fieldId = `field_${Date.now()}_${this.fieldCounter}`;
        
        const fieldTemplates = {
            text: {
                type: 'text',
                label: '单行文本',
                placeholder: '请输入...',
                required: false
            },
            textarea: {
                type: 'textarea',
                label: '多行文本',
                placeholder: '请输入...',
                required: false
            },
            number: {
                type: 'number',
                label: '数字',
                placeholder: '请输入数字...',
                required: false
            },
            email: {
                type: 'email',
                label: '邮箱',
                placeholder: '请输入邮箱地址...',
                required: false
            },
            tel: {
                type: 'tel',
                label: '电话',
                placeholder: '请输入电话号码...',
                required: false
            },
            date: {
                type: 'date',
                label: '日期',
                required: false
            },
            select: {
                type: 'select',
                label: '下拉选择',
                options: ['选项1', '选项2', '选项3'],
                required: false
            },
            radio: {
                type: 'radio',
                label: '单选框',
                options: ['选项1', '选项2', '选项3'],
                required: false
            },
            checkbox: {
                type: 'checkbox',
                label: '多选框',
                options: ['选项1', '选项2', '选项3'],
                required: false
            },
            file: {
                type: 'file',
                label: '文件上传',
                accept: '*',
                required: false
            },
            rating: {
                type: 'rating',
                label: '评分',
                maxStars: 5,
                required: false
            },
            divider: {
                type: 'divider',
                label: ''
            }
        };

        const field = {
            id: fieldId,
            ...fieldTemplates[type]
        };

        this.fields.push(field);
        this.renderCanvas();
        this.selectField(fieldId);
        this.saveToStorage();
        
        // 隐藏空状态
        const emptyState = document.querySelector('.form-canvas .empty-state');
        if (emptyState) {
            emptyState.remove();
        }
    }

    // 渲染画布
    renderCanvas() {
        const canvas = document.getElementById('form-canvas');
        
        if (this.fields.length === 0) {
            canvas.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-hand-pointer"></i>
                    <p>从左侧拖拽字段到这里</p>
                </div>
            `;
            return;
        }

        canvas.innerHTML = this.fields.map(field => this.renderField(field)).join('');
        
        // 绑定字段事件
        this.bindFieldEvents();
    }

    // 渲染单个字段
    renderField(field) {
        const isSelected = field.id === this.selectedFieldId ? 'selected' : '';
        
        let inputHtml = '';
        
        switch (field.type) {
            case 'text':
            case 'number':
            case 'email':
            case 'tel':
                inputHtml = `<input type="${field.type}" class="field-input" placeholder="${field.placeholder || ''}" disabled>`;
                break;
            case 'textarea':
                inputHtml = `<textarea class="field-input" placeholder="${field.placeholder || ''}" disabled></textarea>`;
                break;
            case 'date':
                inputHtml = `<input type="date" class="field-input" disabled>`;
                break;
            case 'select':
                inputHtml = `
                    <select class="field-input" disabled>
                        <option value="">请选择...</option>
                        ${field.options.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                    </select>
                `;
                break;
            case 'radio':
                inputHtml = `
                    <div class="field-options">
                        ${field.options.map((opt, idx) => `
                            <div class="field-option">
                                <input type="radio" name="${field.id}" id="${field.id}_opt_${idx}" disabled>
                                <label for="${field.id}_opt_${idx}">${opt}</label>
                            </div>
                        `).join('')}
                    </div>
                `;
                break;
            case 'checkbox':
                inputHtml = `
                    <div class="field-options">
                        ${field.options.map((opt, idx) => `
                            <div class="field-option">
                                <input type="checkbox" id="${field.id}_opt_${idx}" disabled>
                                <label for="${field.id}_opt_${idx}">${opt}</label>
                            </div>
                        `).join('')}
                    </div>
                `;
                break;
            case 'file':
                inputHtml = `<input type="file" class="field-input" ${field.accept !== '*' ? `accept="${field.accept}"` : ''} disabled>`;
                break;
            case 'rating':
                inputHtml = `
                    <div class="rating-stars">
                        ${Array(field.maxStars || 5).fill(0).map((_, i) => `
                            <i class="fas fa-star star" data-value="${i + 1}"></i>
                        `).join('')}
                    </div>
                `;
                break;
            case 'divider':
                return `<div class="divider-field" data-id="${field.id}"></div>`;
        }

        return `
            <div class="form-field ${isSelected}" data-id="${field.id}" onclick="app.selectField('${field.id}')">
                <div class="field-actions">
                    <button class="field-action-btn move" onclick="event.stopPropagation(); app.moveField('${field.id}', -1)" title="上移">
                        <i class="fas fa-arrow-up"></i>
                    </button>
                    <button class="field-action-btn move" onclick="event.stopPropagation(); app.moveField('${field.id}', 1)" title="下移">
                        <i class="fas fa-arrow-down"></i>
                    </button>
                    <button class="field-action-btn" onclick="event.stopPropagation(); app.deleteField('${field.id}')" title="删除">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <label class="field-label">
                    ${field.label}
                    ${field.required ? '<span class="field-required">*</span>' : ''}
                </label>
                ${inputHtml}
                ${field.helpText ? `<div class="field-help">${field.helpText}</div>` : ''}
            </div>
        `;
    }

    // 绑定字段事件
    bindFieldEvents() {
        // 评分组件交互
        document.querySelectorAll('.rating-stars .star').forEach(star => {
            star.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = parseInt(e.target.dataset.value);
                const stars = e.target.parentElement.querySelectorAll('.star');
                stars.forEach((s, i) => {
                    s.classList.toggle('active', i < value);
                });
            });
        });
    }

    // 选择字段
    selectField(fieldId) {
        this.selectedFieldId = fieldId;
        this.renderCanvas();
        this.renderProperties();
    }

    // 渲染属性面板
    renderProperties() {
        const panel = document.getElementById('properties-content');
        
        if (!this.selectedFieldId) {
            panel.innerHTML = `
                <div class="empty-properties">
                    <i class="fas fa-mouse-pointer"></i>
                    <p>点击字段编辑属性</p>
                </div>
            `;
            return;
        }

        const field = this.fields.find(f => f.id === this.selectedFieldId);
        if (!field) return;

        let propertiesHtml = `
            <div class="property-group">
                <label>字段标签</label>
                <input type="text" id="prop-label" value="${field.label}" onchange="app.updateField('${field.id}', 'label', this.value)">
            </div>
        `;

        if (field.type !== 'divider') {
            propertiesHtml += `
                <div class="property-group">
                    <label>
                        <input type="checkbox" id="prop-required" ${field.required ? 'checked' : ''} onchange="app.updateField('${field.id}', 'required', this.checked)">
                        必填字段
                    </label>
                </div>
            `;
        }

        if (['text', 'textarea', 'number', 'email', 'tel'].includes(field.type)) {
            propertiesHtml += `
                <div class="property-group">
                    <label>占位提示</label>
                    <input type="text" id="prop-placeholder" value="${field.placeholder || ''}" onchange="app.updateField('${field.id}', 'placeholder', this.value)">
                </div>
            `;
        }

        if (['select', 'radio', 'checkbox'].includes(field.type)) {
            propertiesHtml += `
                <div class="property-group">
                    <label>选项</label>
                    <div class="options-list" id="options-list">
                        ${field.options.map((opt, idx) => `
                            <div class="option-item">
                                <input type="text" value="${opt}" onchange="app.updateOption('${field.id}', ${idx}, this.value)">
                                <button onclick="app.removeOption('${field.id}', ${idx})"><i class="fas fa-times"></i></button>
                            </div>
                        `).join('')}
                    </div>
                    <button class="add-option-btn" onclick="app.addOption('${field.id}')">
                        <i class="fas fa-plus"></i> 添加选项
                    </button>
                </div>
            `;
        }

        if (field.type === 'rating') {
            propertiesHtml += `
                <div class="property-group">
                    <label>最大星级</label>
                    <input type="number" min="3" max="10" value="${field.maxStars || 5}" onchange="app.updateField('${field.id}', 'maxStars', parseInt(this.value))">
                </div>
            `;
        }

        if (field.type === 'file') {
            propertiesHtml += `
                <div class="property-group">
                    <label>文件类型限制</label>
                    <select onchange="app.updateField('${field.id}', 'accept', this.value)">
                        <option value="*" ${field.accept === '*' ? 'selected' : ''}>所有文件</option>
                        <option value="image/*" ${field.accept === 'image/*' ? 'selected' : ''}>图片</option>
                        <option value=".pdf,.doc,.docx" ${field.accept === '.pdf,.doc,.docx' ? 'selected' : ''}>文档</option>
                    </select>
                </div>
            `;
        }

        panel.innerHTML = propertiesHtml;
    }

    // 更新字段属性
    updateField(fieldId, prop, value) {
        const field = this.fields.find(f => f.id === fieldId);
        if (field) {
            field[prop] = value;
            this.renderCanvas();
            this.saveToStorage();
        }
    }

    // 更新选项
    updateOption(fieldId, index, value) {
        const field = this.fields.find(f => f.id === fieldId);
        if (field && field.options) {
            field.options[index] = value;
            this.renderCanvas();
            this.saveToStorage();
        }
    }

    // 添加选项
    addOption(fieldId) {
        const field = this.fields.find(f => f.id === fieldId);
        if (field && field.options) {
            field.options.push(`选项${field.options.length + 1}`);
            this.renderProperties();
            this.renderCanvas();
            this.saveToStorage();
        }
    }

    // 删除选项
    removeOption(fieldId, index) {
        const field = this.fields.find(f => f.id === fieldId);
        if (field && field.options && field.options.length > 1) {
            field.options.splice(index, 1);
            this.renderProperties();
            this.renderCanvas();
            this.saveToStorage();
        }
    }

    // 删除字段
    deleteField(fieldId) {
        this.fields = this.fields.filter(f => f.id !== fieldId);
        if (this.selectedFieldId === fieldId) {
            this.selectedFieldId = null;
        }
        this.renderCanvas();
        this.renderProperties();
        this.saveToStorage();
    }

    // 移动字段
    moveField(fieldId, direction) {
        const index = this.fields.findIndex(f => f.id === fieldId);
        if (index === -1) return;
        
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= this.fields.length) return;
        
        [this.fields[index], this.fields[newIndex]] = [this.fields[newIndex], this.fields[index]];
        this.renderCanvas();
        this.saveToStorage();
    }

    // 编辑表单标题
    editFormHeader() {
        document.getElementById('edit-form-title').value = this.formTitle;
        document.getElementById('edit-form-desc').value = this.formDesc === '点击编辑表单标题和描述...' ? '' : this.formDesc;
        document.getElementById('header-modal').classList.add('active');
    }

    // 保存表单标题
    saveHeader() {
        this.formTitle = document.getElementById('edit-form-title').value || '未命名表单';
        this.formDesc = document.getElementById('edit-form-desc').value || '点击编辑表单标题和描述...';
        
        document.getElementById('form-title').textContent = this.formTitle;
        document.getElementById('form-desc').textContent = this.formDesc;
        
        this.closeModal('header-modal');
        this.saveToStorage();
    }

    // 关闭模态框
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    // 渲染预览
    renderPreview() {
        const container = document.getElementById('preview-form');
        
        if (this.fields.length === 0) {
            container.innerHTML = `
                <div class="form-header">
                    <h1>${this.formTitle}</h1>
                    <p>${this.formDesc}</p>
                </div>
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <p>表单暂无内容</p>
                </div>
            `;
            return;
        }

        let fieldsHtml = this.fields.map(field => this.renderPreviewField(field)).join('');
        
        container.innerHTML = `
            <div class="form-header">
                <h1>${this.formTitle}</h1>
                <p>${this.formDesc}</p>
            </div>
            <form id="preview-form-element" onsubmit="app.handleSubmit(event)">
                ${fieldsHtml}
                <button type="submit" class="submit-btn">
                    <i class="fas fa-paper-plane"></i> 提交表单
                </button>
            </form>
        `;
    }

    // 渲染预览字段
    renderPreviewField(field) {
        let inputHtml = '';
        const required = field.required ? 'required' : '';
        
        switch (field.type) {
            case 'text':
            case 'number':
            case 'email':
            case 'tel':
                inputHtml = `<input type="${field.type}" name="${field.id}" class="field-input" placeholder="${field.placeholder || ''}" ${required}>`;
                break;
            case 'textarea':
                inputHtml = `<textarea name="${field.id}" class="field-input" placeholder="${field.placeholder || ''}" ${required}></textarea>`;
                break;
            case 'date':
                inputHtml = `<input type="date" name="${field.id}" class="field-input" ${required}>`;
                break;
            case 'select':
                inputHtml = `
                    <select name="${field.id}" class="field-input" ${required}>
                        <option value="">请选择...</option>
                        ${field.options.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                    </select>
                `;
                break;
            case 'radio':
                inputHtml = `
                    <div class="field-options">
                        ${field.options.map((opt, idx) => `
                            <div class="field-option">
                                <input type="radio" name="${field.id}" id="preview_${field.id}_opt_${idx}" value="${opt}" ${required}>
                                <label for="preview_${field.id}_opt_${idx}">${opt}</label>
                            </div>
                        `).join('')}
                    </div>
                `;
                break;
            case 'checkbox':
                inputHtml = `
                    <div class="field-options">
                        ${field.options.map((opt, idx) => `
                            <div class="field-option">
                                <input type="checkbox" name="${field.id}[]" id="preview_${field.id}_opt_${idx}" value="${opt}">
                                <label for="preview_${field.id}_opt_${idx}">${opt}</label>
                            </div>
                        `).join('')}
                    </div>
                `;
                break;
            case 'file':
                inputHtml = `<input type="file" name="${field.id}" class="field-input" ${field.accept !== '*' ? `accept="${field.accept}"` : ''} ${required}>`;
                break;
            case 'rating':
                inputHtml = `
                    <div class="rating-stars" data-name="${field.id}">
                        ${Array(field.maxStars || 5).fill(0).map((_, i) => `
                            <i class="fas fa-star star" data-value="${i + 1}" onclick="app.setRating('${field.id}', ${i + 1})"></i>
                        `).join('')}
                    </div>
                    <input type="hidden" name="${field.id}" id="rating_${field.id}">
                `;
                break;
            case 'divider':
                return `<div class="divider-field"></div>`;
        }

        return `
            <div class="form-field">
                <label class="field-label">
                    ${field.label}
                    ${field.required ? '<span class="field-required">*</span>' : ''}
                </label>
                ${inputHtml}
                ${field.helpText ? `<div class="field-help">${field.helpText}</div>` : ''}
            </div>
        `;
    }

    // 设置评分
    setRating(fieldId, value) {
        const container = document.querySelector(`.rating-stars[data-name="${fieldId}"]`);
        const stars = container.querySelectorAll('.star');
        const input = document.getElementById(`rating_${fieldId}`);
        
        stars.forEach((star, i) => {
            star.classList.toggle('active', i < value);
        });
        
        input.value = value;
    }

    // 处理表单提交
    handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const data = {};
        
        this.fields.forEach(field => {
            if (field.type === 'checkbox') {
                data[field.label] = formData.getAll(`${field.id}[]`).join(', ');
            } else if (field.type === 'rating') {
                data[field.label] = formData.get(field.id) || '0';
            } else if (field.type !== 'divider') {
                data[field.label] = formData.get(field.id) || '';
            }
        });

        const response = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            data: data
        };

        this.responses.push(response);
        localStorage.setItem('formResponses', JSON.stringify(this.responses));
        
        this.showToast('表单提交成功！', 'success');
        this.updateStats();
        e.target.reset();
    }

    // 渲染数据列表
    renderResponses() {
        const tbody = document.getElementById('responses-tbody');
        
        if (this.responses.length === 0) {
            tbody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="2">
                        <i class="fas fa-inbox"></i>
                        <p>暂无数据</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.responses.slice().reverse().map(response => {
            const date = new Date(response.timestamp);
            const dateStr = date.toLocaleString('zh-CN');
            const dataPreview = Object.entries(response.data)
                .map(([k, v]) => `${k}: ${v}`)
                .join(', ');
            
            return `
                <tr>
                    <td>${dateStr}</td>
                    <td class="response-data" title="${dataPreview}">${dataPreview}</td>
                </tr>
            `;
        }).join('');
    }

    // 更新统计数据
    updateStats() {
        document.getElementById('total-responses').textContent = this.responses.length;
        
        const today = new Date().toDateString();
        const todayCount = this.responses.filter(r => 
            new Date(r.timestamp).toDateString() === today
        ).length;
        document.getElementById('today-responses').textContent = todayCount;
    }

    // 导出数据
    exportData() {
        if (this.responses.length === 0) {
            this.showToast('没有数据可导出', 'error');
            return;
        }

        let csv = '提交时间,' + Object.keys(this.responses[0].data).join(',') + '\n';
        
        this.responses.forEach(response => {
            const date = new Date(response.timestamp).toLocaleString('zh-CN');
            const values = Object.values(response.data).map(v => `"${v}"`).join(',');
            csv += `${date},${values}\n`;
        });

        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `form_data_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
        this.showToast('数据导出成功', 'success');
    }

    // 清空数据
    clearData() {
        if (this.responses.length === 0) {
            this.showToast('没有数据需要清空', 'error');
            return;
        }
        
        if (confirm('确定要清空所有收集的数据吗？此操作不可恢复。')) {
            this.responses = [];
            localStorage.removeItem('formResponses');
            this.updateStats();
            this.renderResponses();
            this.showToast('数据已清空', 'success');
        }
    }

    // 更新分享链接
    updateShareLink() {
        const baseUrl = window.location.origin.includes('localhost:3512') 
            ? window.location.origin 
            : 'http://localhost:3512';
        const link = `${baseUrl}/form/public`;
        document.getElementById('share-link').value = link;
        document.getElementById('embed-code').value = `<iframe src="${link}" width="100%" height="600" frameborder="0"></iframe>`;
    }

    // 复制链接
    copyLink() {
        const input = document.getElementById('share-link');
        input.select();
        document.execCommand('copy');
        this.showToast('链接已复制到剪贴板', 'success');
    }

    // 复制嵌入代码
    copyEmbed() {
        const textarea = document.getElementById('embed-code');
        textarea.select();
        document.execCommand('copy');
        this.showToast('代码已复制到剪贴板', 'success');
    }

    // 保存表单
    saveForm() {
        this.saveToStorage();
        this.showToast('表单保存成功', 'success');
    }

    // 清空表单
    clearForm() {
        if (this.fields.length === 0) {
            this.showToast('表单已经是空的', 'error');
            return;
        }
        
        if (confirm('确定要清空所有字段吗？此操作不可恢复。')) {
            this.fields = [];
            this.selectedFieldId = null;
            this.formTitle = '未命名表单';
            this.formDesc = '点击编辑表单标题和描述...';
            document.getElementById('form-title').textContent = this.formTitle;
            document.getElementById('form-desc').textContent = this.formDesc;
            this.renderCanvas();
            this.renderProperties();
            this.saveToStorage();
            this.showToast('表单已清空', 'success');
        }
    }

    // 保存到本地存储
    saveToStorage() {
        const data = {
            fields: this.fields,
            formTitle: this.formTitle,
            formDesc: this.formDesc,
            fieldCounter: this.fieldCounter
        };
        localStorage.setItem('formBuilderData', JSON.stringify(data));
    }

    // 从本地存储加载
    loadFromStorage() {
        const data = localStorage.getItem('formBuilderData');
        if (data) {
            const parsed = JSON.parse(data);
            this.fields = parsed.fields || [];
            this.formTitle = parsed.formTitle || '未命名表单';
            this.formDesc = parsed.formDesc || '点击编辑表单标题和描述...';
            this.fieldCounter = parsed.fieldCounter || 0;
            
            document.getElementById('form-title').textContent = this.formTitle;
            document.getElementById('form-desc').textContent = this.formDesc;
            this.renderCanvas();
        }
    }

    // 显示提示消息
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type} show`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// 初始化应用
const app = new FormBuilder();
