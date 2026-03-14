// Main Logic for Smart Report Module

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    renderTemplateList();
    renderQuickTags();
    renderHistoryReports();
    // Switch to "My Reports" by default for all users
    switchTab('reports');
}

// ==========================================
// GLOBAL STATE MANAGEMENT
// ==========================================
let knowledgeBaseEnabled = true; // Knowledge base toggle state
let currentEditingTemplate = null; // Current template being edited
let currentSelectedModule = null; // Currently selected module ID
let quillEditor = null; // Quill rich text editor instance

// ==========================================
// ROLE & GLOBAL UI MANAGEMENT
// ==========================================
// Toggle user menu dropdown
function toggleUserMenu(event) {
    event.stopPropagation();
    const dropdown = document.getElementById('user-menu-dropdown');
    dropdown.classList.toggle('hidden');
}

// Close user menu when clicking outside
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('user-menu-dropdown');
    const userButton = event.target.closest('[onclick*="toggleUserMenu"]');
    
    if (!userButton && !dropdown.contains(event.target)) {
        dropdown.classList.add('hidden');
    }
});

// Handle logout
function handleLogout() {
    showToast('正在退出登录...', 'info');
    setTimeout(() => {
        showToast('已成功退出登录', 'success');
        // Here you can add actual logout logic, like clearing session/tokens
        // For now, just reload the page
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }, 500);
}

// Legacy function for backward compatibility (if needed)
function toggleRole() {
    currentRole = currentRole === 'admin' ? 'user' : 'admin';
    document.getElementById('current-role-badge').textContent = currentRole === 'admin' ? '管理员' : '普通用户';
    
    const tabTemplateManage = document.getElementById('tab-template-manage');
    
    if (currentRole === 'user') {
        tabTemplateManage.classList.add('hidden');
        switchTab('reports');
        showToast('已切换至普通用户视角');
    } else {
        tabTemplateManage.classList.remove('hidden');
        showToast('已切换至管理员视角');
    }
}

function switchTab(tab) {
    const viewTemplate = document.getElementById('view-template-list');
    const viewReports = document.getElementById('view-my-reports');
    const tabTplBtn = document.getElementById('tab-template-manage');
    const tabRepBtn = document.getElementById('tab-my-reports');

    if (tab === 'template') {
        viewTemplate.classList.remove('opacity-0', 'pointer-events-none');
        viewReports.classList.add('opacity-0', 'pointer-events-none');
        
        tabTplBtn.className = "px-4 py-2 border-b-2 border-primary text-primary font-medium text-sm transition-colors";
        tabRepBtn.className = "px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 font-medium text-sm transition-colors mr-2";
    } else {
        viewReports.classList.remove('opacity-0', 'pointer-events-none');
        viewTemplate.classList.add('opacity-0', 'pointer-events-none');
        
        tabRepBtn.className = "px-4 py-2 border-b-2 border-primary text-primary font-medium text-sm transition-colors mr-2";
        tabTplBtn.className = "px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 font-medium text-sm transition-colors";
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const iconClass = type === 'success' ? 'fa-circle-check text-green-400' : 
                      type === 'error' ? 'fa-circle-xmark text-red-400' : 
                      'fa-circle-info text-blue-400';
    
    toast.className = 'bg-gray-800 text-white px-4 py-2 rounded shadow-lg text-sm flex items-center toast-enter pointer-events-auto';
    toast.innerHTML = `<i class="fa-solid ${iconClass} mr-2"></i> ${message}`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.replace('toast-enter', 'toast-leave');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================
// KNOWLEDGE BASE TOGGLE
// ==========================================
function toggleKnowledgeBase() {
    knowledgeBaseEnabled = !knowledgeBaseEnabled;
    const btn = document.getElementById('knowledge-base-toggle');
    const icon = document.getElementById('kb-check-icon');
    const text = document.getElementById('kb-status-text');
    
    if (knowledgeBaseEnabled) {
        btn.className = "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all bg-primary/10 text-primary border border-primary/30";
        icon.classList.remove('hidden');
        text.textContent = '已选中知识库,将结合知识库数据进行报告生成';
    } else {
        btn.className = "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all bg-gray-100 text-gray-500 border border-gray-200";
        icon.classList.add('hidden');
        text.textContent = '未选中知识库,仅使用模板进行报告生成';
    }
}

// ==========================================
// TEMPLATE LIST VIEW
// ==========================================
function renderTemplateList() {
    const grid = document.getElementById('template-grid');
    const emptyState = document.getElementById('template-empty');
    
    grid.innerHTML = '';
    
    if (mockTemplates.length === 0) {
        grid.classList.add('hidden');
        emptyState.classList.remove('hidden');
        emptyState.classList.add('flex');
        return;
    }
    
    grid.classList.remove('hidden');
    emptyState.classList.add('hidden');
    emptyState.classList.remove('flex');

    mockTemplates.forEach(tpl => {
        const isDraft = tpl.status === 'draft';
        const statusBadge = isDraft 
            ? `<span class="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">草稿</span>`
            : `<span class="px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-green-600 border border-green-200">已发布</span>`;
            
        const card = document.createElement('div');
        card.className = "bg-white rounded-xl border border-gray-200 p-5 hover:-translate-y-1 hover:shadow-md transition-all duration-200 group relative flex flex-col cursor-pointer";
        card.onclick = (e) => {
            if(!e.target.closest('.card-actions')) openTemplateEditor(tpl.id);
        };

        card.innerHTML = `
            <div class="flex justify-between items-start mb-3">
                <h3 class="font-bold text-gray-800 text-lg group-hover:text-primary transition-colors">${tpl.name}</h3>
                ${statusBadge}
            </div>
            <p class="text-sm text-gray-500 mb-4 line-clamp-2 h-10">${tpl.description}</p>
            
            <div class="flex items-center justify-between text-xs text-gray-400 mb-6">
                <div class="flex items-center space-x-3">
                    <span title="创建人" class="flex items-center"><i class="fa-solid fa-user mr-1"></i>${tpl.creator || 'admin'}</span>
                    <span title="创建时间" class="flex items-center"><i class="fa-regular fa-clock mr-1"></i>${tpl.createTime}</span>
                </div>
            </div>
            
            <div class="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between card-actions">
                <div class="text-[11px] text-gray-400">修改于 ${tpl.updateTime}</div>
                <div class="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="openTemplateEditor('${tpl.id}'); event.stopPropagation();" class="w-8 h-8 rounded hover:bg-blue-50 text-gray-500 hover:text-primary transition-colors flex items-center justify-center" title="编辑">
                        <i class="fa-solid fa-pen text-sm"></i>
                    </button>
                    <button onclick="toggleTemplatePublish('${tpl.id}'); event.stopPropagation();" class="w-8 h-8 rounded hover:bg-${isDraft ? 'green' : 'orange'}-50 text-gray-500 hover:text-${isDraft ? 'green' : 'orange'}-600 transition-colors flex items-center justify-center" title="${isDraft ? '发布模板' : '取消发布'}">
                        <i class="fa-solid fa-${isDraft ? 'cloud-arrow-up' : 'cloud-arrow-down'} text-sm"></i>
                    </button>
                    <button onclick="duplicateTemplate('${tpl.id}'); event.stopPropagation();" class="w-8 h-8 rounded hover:bg-gray-100 text-gray-500 transition-colors flex items-center justify-center" title="复制">
                        <i class="fa-regular fa-copy text-sm"></i>
                    </button>
                    <button onclick="deleteTemplate('${tpl.id}'); event.stopPropagation();" class="w-8 h-8 rounded hover:bg-red-50 text-gray-500 hover:text-red-500 transition-colors flex items-center justify-center" title="删除">
                        <i class="fa-regular fa-trash-can text-sm"></i>
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function toggleTemplatePublish(tplId) {
    const tpl = mockTemplates.find(t => t.id === tplId);
    if (!tpl) return;
    
    const newStatus = tpl.status === 'draft' ? 'published' : 'draft';
    tpl.status = newStatus;
    
    showToast(`模板已${newStatus === 'published' ? '发布' : '取消发布'}`, 'success');
    renderTemplateList();
    renderQuickTags(); // Update quick tags
}

function duplicateTemplate(tplId) {
    const tpl = mockTemplates.find(t => t.id === tplId);
    if (!tpl) return;
    
    const newTpl = JSON.parse(JSON.stringify(tpl));
    newTpl.id = 'tpl_' + Date.now();
    newTpl.name = tpl.name + ' (副本)';
    newTpl.status = 'draft';
    newTpl.updateTime = new Date().toLocaleString('zh-CN', {hour12:false}).slice(0, -3);
    
    mockTemplates.unshift(newTpl);
    showToast('模板已复制', 'success');
    renderTemplateList();
}

function deleteTemplate(tplId) {
    if (!confirm('确定要删除此模板吗？此操作不可恢复。')) return;
    
    const index = mockTemplates.findIndex(t => t.id === tplId);
    if (index > -1) {
        mockTemplates.splice(index, 1);
        showToast('模板已删除', 'success');
        renderTemplateList();
        renderQuickTags();
    }
}

// ==========================================
// TEMPLATE EDITOR VIEW
// ==========================================
let currentEditingTplId = null;

function openTemplateEditor(tplId = null) {
    currentEditingTplId = tplId;
    const view = document.getElementById('view-template-editor');
    
    // Initialize or load template
    if (tplId) {
        const tpl = mockTemplates.find(t => t.id === tplId);
        currentEditingTemplate = JSON.parse(JSON.stringify(tpl)); // Deep copy
        document.getElementById('editor-template-name').value = tpl.name;
    } else {
        // Create new template
        currentEditingTemplate = {
            id: 'tpl_new_' + Date.now(),
            name: '未命名报告模板',
            description: '',
            keywords: [],
            status: 'draft',
            creator: currentRole === 'admin' ? 'admin' : '普通用户',
            createTime: new Date().toLocaleString('zh-CN', {hour12:false}).slice(0, -3),
            updateTime: new Date().toLocaleString('zh-CN', {hour12:false}).slice(0, -3),
            chapterCount: 0,
            paramCount: 0,
            params: [],
            outline: [],
            modules: []
        };
        document.getElementById('editor-template-name').value = currentEditingTemplate.name;
    }
    
    renderEditorOutline();
    renderEditorCanvas();
    switchPropTab('template');
    
    view.classList.remove('opacity-0', 'pointer-events-none', 'translate-x-full');
    view.classList.add('translate-x-0');
}

function closeTemplateEditor() {
    const view = document.getElementById('view-template-editor');
    view.classList.add('opacity-0', 'pointer-events-none', 'translate-x-full');
    view.classList.remove('translate-x-0');
    currentEditingTemplate = null;
    currentSelectedModule = null;
    renderTemplateList(); // Refresh list on close
}

function saveTemplate(status) {
    if (!currentEditingTemplate) return;
    
    // Update template name
    currentEditingTemplate.name = document.getElementById('editor-template-name').value;
    currentEditingTemplate.status = status;
    currentEditingTemplate.updateTime = new Date().toLocaleString('zh-CN', {hour12:false}).slice(0, -3);
    currentEditingTemplate.chapterCount = currentEditingTemplate.outline.length;
    currentEditingTemplate.paramCount = currentEditingTemplate.params.length;
    
    // Save to mockTemplates
    const index = mockTemplates.findIndex(t => t.id === currentEditingTemplate.id);
    if (index > -1) {
        mockTemplates[index] = currentEditingTemplate;
    } else {
        mockTemplates.unshift(currentEditingTemplate);
    }
    
    showToast(`模板已保存为${status === 'published' ? '发布状态' : '草稿'}`, 'success');
    setTimeout(closeTemplateEditor, 500);
}

// ==========================================
// OUTLINE MANAGEMENT (Chapter Tree) - 支持三级标题
// ==========================================
function renderEditorOutline() {
    const container = document.getElementById('editor-outline-tree');
    container.innerHTML = '';
    
    if (!currentEditingTemplate || currentEditingTemplate.outline.length === 0) {
        container.innerHTML = '<div class="text-center py-10 text-gray-400 text-xs">暂无章节<br/>点击下方添加</div>';
        return;
    }
    
    // 构建树形结构
    const tree = buildChapterTree(currentEditingTemplate.outline);
    
    // 渲染树形节点
    function renderTreeNode(node, depth = 0) {
        const ch = node.chapter;
        const indent = depth * 16; // 每级缩进16px
        
        // 图标根据层级选择
        let icon = 'fa-folder';
        if (depth === 1) icon = 'fa-folder-open';
        if (depth === 2) icon = 'fa-file';
        
        const item = document.createElement('div');
        item.className = "flex items-center justify-between px-2 py-1.5 hover:bg-gray-50 rounded cursor-pointer group mb-0.5 chapter-item";
        item.dataset.chapterId = ch.id;
        item.dataset.level = ch.level;
        item.style.paddingLeft = `${8 + indent}px`;
        
        item.innerHTML = `
            <div class="flex items-center flex-1 overflow-hidden min-w-0">
                <i class="fa-solid fa-grip-vertical text-gray-300 cursor-grab mr-2 hover:text-gray-500 text-xs chapter-handle shrink-0"></i>
                <i class="fa-regular ${icon} text-primary mr-2 text-xs shrink-0"></i>
                <span class="text-sm text-gray-700 truncate font-medium chapter-title" ondblclick="renameChapter('${ch.id}')" title="${ch.title}">${ch.title}</span>
            </div>
            <div class="hidden group-hover:flex items-center space-x-1 pl-2 shrink-0">
                <button onclick="moveChapterNew('${ch.id}', 'up'); event.stopPropagation();" class="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-primary text-xs rounded hover:bg-blue-50" title="上移">
                    <i class="fa-solid fa-arrow-up"></i>
                </button>
                <button onclick="moveChapterNew('${ch.id}', 'down'); event.stopPropagation();" class="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-primary text-xs rounded hover:bg-blue-50" title="下移">
                    <i class="fa-solid fa-arrow-down"></i>
                </button>
                ${ch.level < 3 ? `<button onclick="addSubChapter('${ch.id}'); event.stopPropagation();" class="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-green-500 text-xs rounded hover:bg-green-50" title="添加子章节">
                    <i class="fa-solid fa-plus"></i>
                </button>` : ''}
                <button onclick="deleteChapterNew('${ch.id}'); event.stopPropagation();" class="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-red-500 text-xs rounded hover:bg-red-50" title="删除">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `;
        
        item.onclick = (e) => {
            if (!e.target.closest('button') && !e.target.closest('.chapter-title')) {
                scrollToChapter(ch.id);
            }
        };
        
        container.appendChild(item);
        
        // 递归渲染子节点
        node.children.forEach(childNode => {
            renderTreeNode(childNode, depth + 1);
        });
    }
    
    // 渲染所有根节点
    tree.forEach(node => renderTreeNode(node, 0));
}

function addChapter() {
    if (!currentEditingTemplate) return;
    
    // 默认添加一级章节
    const level1Count = currentEditingTemplate.outline.filter(c => c.level === 1).length;
    const newChapter = {
        id: 'ch_' + Date.now(),
        title: '新章节',
        order: level1Count + 1,
        level: 1,
        parentId: null
    };
    
    currentEditingTemplate.outline.push(newChapter);
    updateChapterOrders(currentEditingTemplate.outline);
    renderEditorOutline();
    renderEditorCanvas();
    
    // Auto focus to rename
    setTimeout(() => {
        renameChapter(newChapter.id);
    }, 100);
}

// 添加子章节
function addSubChapter(parentId) {
    if (!currentEditingTemplate) return;
    
    const parent = currentEditingTemplate.outline.find(c => c.id === parentId);
    if (!parent || parent.level >= 3) {
        showToast('最多支持三级标题', 'error');
        return;
    }
    
    const childLevel = parent.level + 1;
    const existingChildren = currentEditingTemplate.outline.filter(
        c => c.parentId === parentId && c.level === childLevel
    );
    
    const newChapter = {
        id: 'ch_' + Date.now(),
        title: '新子章节',
        order: existingChildren.length + 1,
        level: childLevel,
        parentId: parentId
    };
    
    currentEditingTemplate.outline.push(newChapter);
    updateChapterOrders(currentEditingTemplate.outline);
    renderEditorOutline();
    renderEditorCanvas();
    
    setTimeout(() => {
        renameChapter(newChapter.id);
    }, 100);
}

function renameChapter(chapterId) {
    const ch = currentEditingTemplate.outline.find(c => c.id === chapterId);
    if (!ch) return;
    
    const newName = prompt('请输入新的章节名称（可包含编号）:', ch.title);
    if (newName && newName.trim()) {
        ch.title = newName.trim();
        renderEditorOutline();
        renderEditorCanvas();
    }
}

// 更新章节标题（中间编辑区直接编辑）
function updateChapterTitle(chapterId, newTitle) {
    const ch = currentEditingTemplate.outline.find(c => c.id === chapterId);
    if (!ch) return;
    
    const trimmedTitle = newTitle.trim();
    if (trimmedTitle && trimmedTitle !== ch.title) {
        ch.title = trimmedTitle;
        renderEditorOutline(); // 同步更新左侧大纲
    }
}

// 显示标题级别选择器
function showLevelSelector(chapterId, event) {
    event.stopPropagation();
    
    // 移除已存在的选择器
    const existing = document.getElementById('level-selector-popup');
    if (existing) existing.remove();
    
    const chapter = currentEditingTemplate.outline.find(c => c.id === chapterId);
    if (!chapter) return;
    
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    
    const popup = document.createElement('div');
    popup.id = 'level-selector-popup';
    popup.className = 'fixed bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 animate-scale-in';
    popup.style.left = `${rect.left}px`;
    popup.style.top = `${rect.bottom + 5}px`;
    
    popup.innerHTML = `
        <div class="px-3 py-1 text-xs text-gray-500 font-medium border-b border-gray-100 mb-1">选择标题级别</div>
        ${[1, 2, 3].map(level => `
            <button onclick="changeChapterLevel('${chapterId}', ${level}); document.getElementById('level-selector-popup').remove();" 
                    class="w-full px-4 py-2 text-left hover:bg-blue-50 transition-colors flex items-center justify-between ${chapter.level === level ? 'bg-blue-50 text-primary' : 'text-gray-700'}">
                <span class="font-medium">H${level}</span>
                <span class="text-xs text-gray-400">${level === 1 ? '一级标题' : level === 2 ? '二级标题' : '三级标题'}</span>
                ${chapter.level === level ? '<i class="fa-solid fa-check text-primary ml-2"></i>' : ''}
            </button>
        `).join('')}
    `;
    
    document.body.appendChild(popup);
    
    // 点击外部关闭
    setTimeout(() => {
        const closeHandler = (e) => {
            if (!popup.contains(e.target) && e.target !== button) {
                popup.remove();
                document.removeEventListener('click', closeHandler);
            }
        };
        document.addEventListener('click', closeHandler);
    }, 0);
}

// 改变章节级别
function changeChapterLevel(chapterId, newLevel) {
    const chapter = currentEditingTemplate.outline.find(c => c.id === chapterId);
    if (!chapter) return;
    
    const oldLevel = chapter.level;
    if (oldLevel === newLevel) return;
    
    // 如果降级（变大），需要检查并删除子章节
    if (newLevel > oldLevel) {
        const descendants = getChapterDescendants(chapterId, currentEditingTemplate.outline);
        if (descendants.length > 0) {
            if (!confirm(`改变级别将删除 ${descendants.length} 个子章节，确定继续？`)) {
                return;
            }
            // 删除所有子章节及其模块
            descendants.forEach(desc => {
                const index = currentEditingTemplate.outline.findIndex(c => c.id === desc.id);
                if (index > -1) {
                    currentEditingTemplate.outline.splice(index, 1);
                }
                currentEditingTemplate.modules = currentEditingTemplate.modules.filter(m => m.chapterId !== desc.id);
            });
        }
    }
    
    // 更新章节级别
    chapter.level = newLevel;
    
    // 如果是降级到二级或三级，需要找到合适的父节点
    if (newLevel === 2) {
        // 查找最近的一级章节作为父节点
        const level1Chapters = currentEditingTemplate.outline.filter(c => c.level === 1);
        if (level1Chapters.length > 0) {
            chapter.parentId = level1Chapters[level1Chapters.length - 1].id;
        } else {
            // 没有一级章节，自动创建一个或保持为null
            chapter.parentId = null;
            chapter.level = 1; // 回退到一级
            showToast('没有一级章节可作为父节点，已保持为一级标题', 'error');
            return;
        }
    } else if (newLevel === 3) {
        // 查找最近的二级章节作为父节点
        const level2Chapters = currentEditingTemplate.outline.filter(c => c.level === 2);
        if (level2Chapters.length > 0) {
            chapter.parentId = level2Chapters[level2Chapters.length - 1].id;
        } else {
            chapter.parentId = null;
            chapter.level = 1;
            showToast('没有二级章节可作为父节点，已保持为一级标题', 'error');
            return;
        }
    } else if (newLevel === 1) {
        chapter.parentId = null;
    }
    
    updateChapterOrders(currentEditingTemplate.outline);
    renderEditorOutline();
    renderEditorCanvas();
    showToast(`章节级别已更新为 H${newLevel}`, 'success');
}

// 新的移动章节函数（支持三级结构）
function moveChapterNew(chapterId, direction) {
    const chapter = currentEditingTemplate.outline.find(c => c.id === chapterId);
    if (!chapter) return;
    
    // 检查是否可以移动
    if (!canMoveChapter(chapter, direction, currentEditingTemplate.outline)) {
        return;
    }
    
    // 获取同级兄弟节点
    const siblings = currentEditingTemplate.outline.filter(c => 
        c.level === chapter.level && 
        c.parentId === chapter.parentId
    ).sort((a, b) => a.order - b.order);
    
    const currentIndex = siblings.findIndex(c => c.id === chapterId);
    
    if (direction === 'up' && currentIndex > 0) {
        // 交换order值
        const temp = siblings[currentIndex].order;
        siblings[currentIndex].order = siblings[currentIndex - 1].order;
        siblings[currentIndex - 1].order = temp;
    } else if (direction === 'down' && currentIndex < siblings.length - 1) {
        // 交换order值
        const temp = siblings[currentIndex].order;
        siblings[currentIndex].order = siblings[currentIndex + 1].order;
        siblings[currentIndex + 1].order = temp;
    }
    
    updateChapterOrders(currentEditingTemplate.outline);
    renderEditorOutline();
    renderEditorCanvas();
}

function moveChapter(chapterId, direction) {
    const index = currentEditingTemplate.outline.findIndex(c => c.id === chapterId);
    if (index === -1) return;
    
    if (direction === 'up' && index > 0) {
        [currentEditingTemplate.outline[index], currentEditingTemplate.outline[index - 1]] = 
        [currentEditingTemplate.outline[index - 1], currentEditingTemplate.outline[index]];
    } else if (direction === 'down' && index < currentEditingTemplate.outline.length - 1) {
        [currentEditingTemplate.outline[index], currentEditingTemplate.outline[index + 1]] = 
        [currentEditingTemplate.outline[index + 1], currentEditingTemplate.outline[index]];
    } else {
        return;
    }
    
    renumberChapters();
    renderEditorOutline();
    renderEditorCanvas();
}

// 新的删除章节函数（支持三级结构，同时删除子章节）
function deleteChapterNew(chapterId) {
    const chapter = currentEditingTemplate.outline.find(c => c.id === chapterId);
    if (!chapter) return;
    
    // 获取所有子孙章节
    const descendants = getChapterDescendants(chapterId, currentEditingTemplate.outline);
    const allChaptersToDelete = [chapter, ...descendants];
    
    const chapterNames = allChaptersToDelete.map(ch => ch.title).join('、');
    const confirmMsg = descendants.length > 0 
        ? `删除章节"${chapter.title}"将同时删除 ${descendants.length} 个子章节（${chapterNames}）及其下的所有模块，确定继续？`
        : `删除章节"${chapter.title}"将同时删除该章节下的所有模块，确定继续？`;
    
    if (!confirm(confirmMsg)) return;
    
    // 删除所有章节及其模块
    allChaptersToDelete.forEach(ch => {
        const index = currentEditingTemplate.outline.findIndex(c => c.id === ch.id);
        if (index > -1) {
            currentEditingTemplate.outline.splice(index, 1);
        }
        // 删除该章节下的所有模块
        currentEditingTemplate.modules = currentEditingTemplate.modules.filter(m => m.chapterId !== ch.id);
    });
    
    updateChapterOrders(currentEditingTemplate.outline);
    renderEditorOutline();
    renderEditorCanvas();
    showToast('章节已删除', 'success');
}

function deleteChapter(chapterId) {
    if (!confirm('删除章节将同时删除该章节下的所有模块，确定继续？')) return;
    
    const index = currentEditingTemplate.outline.findIndex(c => c.id === chapterId);
    if (index > -1) {
        currentEditingTemplate.outline.splice(index, 1);
        // Remove modules in this chapter
        currentEditingTemplate.modules = currentEditingTemplate.modules.filter(m => m.chapterId !== chapterId);
        
        renumberChapters();
        renderEditorOutline();
        renderEditorCanvas();
        showToast('章节已删除', 'success');
    }
}

function renumberChapters() {
    currentEditingTemplate.outline.forEach((ch, index) => {
        const oldNumber = ch.title.match(/^(\d+)\./)?.[1];
        const newNumber = index + 1;
        if (oldNumber) {
            ch.title = ch.title.replace(/^\d+\./, `${newNumber}.`);
        } else {
            ch.title = `${newNumber}. ${ch.title}`;
        }
        ch.order = newNumber;
    });
}

function scrollToChapter(chapterId) {
    const chapterEl = document.querySelector(`[data-chapter-id="${chapterId}"]`);
    if (chapterEl) {
        chapterEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Highlight selected chapter in outline
        document.querySelectorAll('.chapter-item').forEach(el => el.classList.remove('bg-blue-50'));
        document.querySelector(`.chapter-item[data-chapter-id="${chapterId}"]`)?.classList.add('bg-blue-50');
    }
}

// ==========================================
// CANVAS RENDERING (Chapter & Module Cards)
// ==========================================
function renderEditorCanvas() {
    const canvas = document.getElementById('editor-main-canvas');
    canvas.innerHTML = '';
    
    if (!currentEditingTemplate) return;
    
    // 如果没有章节，显示添加模块按钮
    if (currentEditingTemplate.outline.length === 0) {
        // 显示无章节模块（chapterId为null）
        const topLevelModules = currentEditingTemplate.modules.filter(m => !m.chapterId);
        
        let modsHtml = '';
        topLevelModules.forEach(mod => {
            modsHtml += renderSingleModule(mod);
        });
        
        canvas.innerHTML = `
            <div class="text-center py-10">
                <div class="mb-6">
                    ${topLevelModules.length === 0 ? `
                        <i class="fa-regular fa-file-lines text-4xl mb-3 text-gray-300"></i>
                        <p class="text-gray-400 mb-4">点击下方按钮开始构建报告</p>
                    ` : `<div class="max-w-3xl mx-auto mb-4">${modsHtml}</div>`}
                </div>
                <div class="flex justify-center space-x-3">
                    <button onclick="showModuleTypePicker(null)" class="px-6 py-3 border-2 border-dashed border-primary rounded-lg text-primary hover:bg-blue-50 transition-colors text-sm font-medium flex items-center">
                        <i class="fa-solid fa-plus mr-2"></i> 添加正文模块
                    </button>
                    <button onclick="addChapter()" class="px-6 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors text-sm font-medium flex items-center">
                        <i class="fa-solid fa-heading mr-2"></i> 添加章节
                    </button>
                </div>
            </div>
        `;
        return;
    }
    
    // 渲染第一个章节之前的模块
    const topLevelModules = currentEditingTemplate.modules.filter(m => !m.chapterId);
    if (topLevelModules.length > 0 || currentEditingTemplate.outline.length > 0) {
        const topSection = document.createElement('div');
        topSection.className = "mb-8";
        
        let topModsHtml = '';
        topLevelModules.forEach(mod => {
            topModsHtml += renderSingleModule(mod);
        });
        
        topSection.innerHTML = `
            <div class="module-list min-h-[20px]">
                ${topModsHtml}
            </div>
            <button onclick="showModuleTypePicker(null)" class="w-full py-3 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:text-primary hover:border-primary hover:bg-blue-50 transition-colors text-sm font-medium flex items-center justify-center mb-4">
                <i class="fa-solid fa-plus mr-2"></i> 在第一个章节前添加模块
            </button>
        `;
        canvas.appendChild(topSection);
    }
    
    currentEditingTemplate.outline.forEach(ch => {
        const chMods = currentEditingTemplate.modules.filter(m => m.chapterId === ch.id);
        
        const chSection = document.createElement('div');
        chSection.className = "mb-8 chapter-section";
        chSection.dataset.chapterId = ch.id;
        
        let modsHtml = '';
        chMods.forEach(mod => {
            modsHtml += renderSingleModule(mod);
        });

        chSection.innerHTML = `
            <div class="border-b-2 border-gray-200 pb-2 mb-4 group flex justify-between items-center chapter-title-bar" data-chapter-id="${ch.id}">
                <div class="flex items-center flex-1 min-w-0">
                    <!-- 级别指示器 -->
                    <div class="relative mr-2 level-indicator-wrapper">
                        <button onclick="showLevelSelector('${ch.id}', event)" class="w-8 h-8 rounded hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-primary transition-colors opacity-0 group-hover:opacity-100" title="调整标题级别">
                            <i class="fa-solid fa-layer-group text-sm"></i>
                        </button>
                    </div>
                    <!-- 可编辑标题 -->
                    <h2 class="text-xl font-bold text-gray-800 editable-chapter-title cursor-text hover:bg-gray-50 px-2 py-1 rounded flex-1" 
                        contenteditable="true" 
                        data-chapter-id="${ch.id}"
                        onblur="updateChapterTitle('${ch.id}', this.innerText)"
                        onkeydown="if(event.key==='Enter'){event.preventDefault(); this.blur();}">${ch.title}</h2>
                </div>
            </div>
            <div class="module-list min-h-[50px]">
                ${modsHtml}
            </div>
            <button onclick="showModuleTypePicker('${ch.id}')" class="w-full py-3 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:text-primary hover:border-primary hover:bg-blue-50 transition-colors text-sm font-medium flex items-center justify-center">
                <i class="fa-solid fa-plus mr-2"></i> 添加模块
            </button>
        `;
        canvas.appendChild(chSection);
    });
}

// 渲染单个模块的辅助函数
function renderSingleModule(mod) {
    let typeColor, typeIcon, typeLabel;
    if(mod.type === 'ai_analysis') { 
        typeColor = 'bg-ai-blue'; 
        typeIcon = 'fa-chart-pie'; 
        typeLabel = 'AI 分析'; 
    }
    else if(mod.type === 'text') { 
        typeColor = 'bg-gray-500'; 
        typeIcon = 'fa-align-left'; 
        typeLabel = '文本'; 
    }
    else if(mod.type === 'ai_summary') { 
        typeColor = 'bg-ai-purple'; 
        typeIcon = 'fa-wand-magic-sparkles'; 
        typeLabel = 'AI 总结'; 
    }

    return `
        <div class="bg-white border-2 border-gray-200 rounded-lg shadow-sm mb-4 overflow-hidden group cursor-pointer hover:border-primary/50 transition-colors module-card ${currentSelectedModule === mod.id ? 'border-primary ring-2 ring-primary/20' : ''}" onclick="selectModule('${mod.id}')" data-module-id="${mod.id}">
            <div class="flex items-center justify-between bg-gray-50 px-4 py-2 border-b border-gray-100">
                <div class="flex items-center space-x-2">
                    <span class="${typeColor} text-white text-[10px] px-1.5 py-0.5 rounded flex items-center"><i class="fa-solid ${typeIcon} mr-1"></i>${typeLabel}</span>
                    <span class="font-medium text-sm text-gray-700">${mod.title}</span>
                </div>
                <div class="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                    <button onclick="moveModule('${mod.id}', 'up'); event.stopPropagation();" class="text-gray-400 hover:text-primary text-xs p-1" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
                    <button onclick="moveModule('${mod.id}', 'down'); event.stopPropagation();" class="text-gray-400 hover:text-primary text-xs p-1" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
                    <button onclick="duplicateModule('${mod.id}'); event.stopPropagation();" class="text-gray-400 hover:text-gray-700 text-xs p-1" title="复制"><i class="fa-regular fa-copy"></i></button>
                    <button onclick="deleteModule('${mod.id}'); event.stopPropagation();" class="text-gray-400 hover:text-red-500 text-xs p-1" title="删除"><i class="fa-regular fa-trash-can"></i></button>
                </div>
            </div>
            <div class="p-4 text-sm text-gray-600 relative">
                ${mod.type === 'text' ? 
                    `<div class="prose prose-sm max-w-none">${mod.content || '<p class="text-gray-400">暂无内容，点击右侧属性面板编辑</p>'}</div>` : 
                  `<div class="border-2 border-dashed border-gray-200 rounded p-6 text-center text-gray-400 bg-gray-50/50">
                     <i class="fa-solid fa-robot text-xl mb-2 text-gray-300"></i>
                     <p class="mb-1 text-xs">AI 内容将在报告生成时实时渲染</p>
                     <p class="text-[10px] text-gray-400 truncate max-w-lg mx-auto">指令：${mod.prompt || '未配置'}</p>
                   </div>`}
            </div>
        </div>
    `;
}

function showModuleTypePicker(chapterId) {
    // Create a popover-style modal
    const existingPicker = document.getElementById('module-type-picker');
    if (existingPicker) existingPicker.remove();
    
    const picker = document.createElement('div');
    picker.id = 'module-type-picker';
    picker.className = 'fixed inset-0 bg-black/20 z-50 flex items-center justify-center';
    picker.onclick = (e) => {
        if (e.target === picker) picker.remove();
    };
    
    picker.innerHTML = `
        <div class="bg-white rounded-xl shadow-2xl p-6 max-w-2xl w-full mx-4 animate-scale-in">
            <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <i class="fa-solid fa-puzzle-piece mr-2 text-primary"></i>
                选择模块类型
            </h3>
            <div class="grid grid-cols-1 gap-3">
                <button onclick="addModule('${chapterId}', 'ai_analysis')" class="flex items-start p-4 border-2 border-gray-200 rounded-lg hover:border-ai-blue hover:bg-blue-50 transition-all text-left group">
                    <div class="w-12 h-12 rounded-lg bg-ai-blue/10 flex items-center justify-center mr-4 group-hover:bg-ai-blue/20 transition-colors shrink-0">
                        <i class="fa-solid fa-chart-line text-2xl text-ai-blue"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="font-bold text-gray-800 mb-1 flex items-center">
                            AI 分析模块
                            <span class="ml-2 text-xs bg-ai-blue text-white px-2 py-0.5 rounded">推荐</span>
                        </div>
                        <p class="text-sm text-gray-500">基于业务数据，AI 自动生成分析内容与图表</p>
                    </div>
                </button>
                
                <button onclick="addModule('${chapterId}', 'text')" class="flex items-start p-4 border-2 border-gray-200 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-all text-left group">
                    <div class="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mr-4 group-hover:bg-gray-200 transition-colors shrink-0">
                        <i class="fa-solid fa-align-left text-2xl text-gray-600"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="font-bold text-gray-800 mb-1">文本模块</div>
                        <p class="text-sm text-gray-500">插入文本内容，支持富文本编辑</p>
                    </div>
                </button>
                
                <button onclick="addModule('${chapterId}', 'ai_summary')" class="flex items-start p-4 border-2 border-gray-200 rounded-lg hover:border-ai-purple hover:bg-purple-50 transition-all text-left group">
                    <div class="w-12 h-12 rounded-lg bg-ai-purple/10 flex items-center justify-center mr-4 group-hover:bg-ai-purple/20 transition-colors shrink-0">
                        <i class="fa-solid fa-wand-magic-sparkles text-2xl text-ai-purple"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="font-bold text-gray-800 mb-1">AI 总结模块</div>
                        <p class="text-sm text-gray-500">基于其他 AI 分析模块的内容进行智能总结</p>
                    </div>
                </button>
            </div>
            <div class="mt-4 text-right">
                <button onclick="document.getElementById('module-type-picker').remove()" class="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm">取消</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(picker);
}

function addModule(chapterId, moduleType) {
    if (!currentEditingTemplate) return;
    
    const newModule = {
        id: 'mod_' + Date.now(),
        chapterId: chapterId,
        type: moduleType,
        title: moduleType === 'ai_analysis' ? '新分析模块' : 
               moduleType === 'text' ? '新文本模块' : 
               '新总结模块',
        content: moduleType === 'text' ? '<p>请在右侧属性面板编辑内容</p>' : '',
        prompt: moduleType !== 'text' ? '' : undefined,
        data_source: moduleType === 'ai_analysis' ? '' : undefined,
        output_types: moduleType === 'ai_analysis' ? ['text'] : undefined,
        chart_type: moduleType === 'ai_analysis' ? '自动推荐' : undefined,
        source_modules: moduleType === 'ai_summary' ? [] : undefined,
        output_length: moduleType === 'ai_summary' ? {min: 100, max: 500} : undefined
    };
    
    currentEditingTemplate.modules.push(newModule);
    
    // Close picker
    document.getElementById('module-type-picker')?.remove();
    
    // Render and select new module
    renderEditorCanvas();
    selectModule(newModule.id);
    showToast('模块已添加', 'success');
}

function deleteModule(moduleId) {
    if (!confirm('确定要删除此模块吗？')) return;
    
    const index = currentEditingTemplate.modules.findIndex(m => m.id === moduleId);
    if (index > -1) {
        currentEditingTemplate.modules.splice(index, 1);
        renderEditorCanvas();
        showToast('模块已删除', 'success');
        
        if (currentSelectedModule === moduleId) {
            currentSelectedModule = null;
            switchPropTab('template');
        }
    }
}

function moveModule(moduleId, direction) {
    const module = currentEditingTemplate.modules.find(m => m.id === moduleId);
    if (!module) return;
    
    const chapModules = currentEditingTemplate.modules.filter(m => m.chapterId === module.chapterId);
    const index = chapModules.findIndex(m => m.id === moduleId);
    
    if (direction === 'up' && index > 0) {
        const prevModule = chapModules[index - 1];
        const modIndex = currentEditingTemplate.modules.indexOf(module);
        const prevIndex = currentEditingTemplate.modules.indexOf(prevModule);
        [currentEditingTemplate.modules[modIndex], currentEditingTemplate.modules[prevIndex]] =
        [currentEditingTemplate.modules[prevIndex], currentEditingTemplate.modules[modIndex]];
    } else if (direction === 'down' && index < chapModules.length - 1) {
        const nextModule = chapModules[index + 1];
        const modIndex = currentEditingTemplate.modules.indexOf(module);
        const nextIndex = currentEditingTemplate.modules.indexOf(nextModule);
        [currentEditingTemplate.modules[modIndex], currentEditingTemplate.modules[nextIndex]] =
        [currentEditingTemplate.modules[nextIndex], currentEditingTemplate.modules[modIndex]];
    } else {
        return;
    }
    
    renderEditorCanvas();
}

function duplicateModule(moduleId) {
    const module = currentEditingTemplate.modules.find(m => m.id === moduleId);
    if (!module) return;
    
    const newModule = JSON.parse(JSON.stringify(module));
    newModule.id = 'mod_' + Date.now();
    newModule.title = module.title + ' (副本)';
    
    const modIndex = currentEditingTemplate.modules.indexOf(module);
    currentEditingTemplate.modules.splice(modIndex + 1, 0, newModule);
    
    renderEditorCanvas();
    showToast('模块已复制', 'success');
}

// ==========================================
// PROPERTIES PANEL
// ==========================================
function switchPropTab(tab) {
    const tabMod = document.getElementById('tab-prop-module');
    const tabTpl = document.getElementById('tab-prop-template');
    const emptyState = document.getElementById('prop-empty-state');
    const formContainer = document.getElementById('prop-form-container');

    if (tab === 'template') {
        tabTpl.className = "flex-1 py-3 text-sm font-medium border-b-2 border-primary text-primary transition-colors";
        tabMod.className = "flex-1 py-3 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700 transition-colors";
        emptyState.classList.add('hidden');
        formContainer.classList.remove('hidden');
        renderTemplateProps();
    } else {
        tabMod.className = "flex-1 py-3 text-sm font-medium border-b-2 border-primary text-primary transition-colors";
        tabTpl.className = "flex-1 py-3 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700 transition-colors";
        
        if (!currentSelectedModule) {
            emptyState.classList.remove('hidden');
            formContainer.classList.add('hidden');
        }
    }
}

function renderTemplateProps() {
    const container = document.getElementById('prop-form-container');
    const tpl = currentEditingTemplate || {};
    
    container.innerHTML = `
        <div class="space-y-4">
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">模板名称 <span class="text-red-500">*</span></label>
                <input type="text" id="tpl-prop-name" value="${tpl.name || ''}" onchange="updateTemplateProp('name', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary">
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">模板描述</label>
                <textarea id="tpl-prop-desc" onchange="updateTemplateProp('description', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary h-20 resize-none">${tpl.description || ''}</textarea>
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">报告匹配关键词</label>
                <div class="border border-gray-200 rounded p-2 flex flex-wrap gap-1 focus-within:border-primary" id="keywords-container">
                    ${(tpl.keywords || []).map(kw => `
                        <span class="bg-blue-50 text-primary text-xs px-2 py-1 rounded flex items-center">
                            ${kw} 
                            <i class="fa-solid fa-xmark ml-1 cursor-pointer hover:text-blue-800" onclick="removeKeyword('${kw}')"></i>
                        </span>
                    `).join('')}
                    <input type="text" id="keyword-input" class="border-none outline-none text-sm w-20 bg-transparent flex-1" placeholder="输入后回车" onkeypress="if(event.key==='Enter'){addKeyword(); event.preventDefault();}">
                </div>
                <p class="text-[10px] text-gray-400 mt-1">用于用户对话生成报告时的语义命中匹配</p>
            </div>
        </div>
    `;
}

function updateTemplateProp(prop, value) {
    if (!currentEditingTemplate) return;
    currentEditingTemplate[prop] = value;
    if (prop === 'name') {
        document.getElementById('editor-template-name').value = value;
    }
}

function addKeyword() {
    const input = document.getElementById('keyword-input');
    const keyword = input.value.trim();
    if (!keyword) return;
    
    if (!currentEditingTemplate.keywords) currentEditingTemplate.keywords = [];
    if (!currentEditingTemplate.keywords.includes(keyword)) {
        currentEditingTemplate.keywords.push(keyword);
        renderTemplateProps();
    }
    input.value = '';
}

function removeKeyword(keyword) {
    if (!currentEditingTemplate.keywords) return;
    const index = currentEditingTemplate.keywords.indexOf(keyword);
    if (index > -1) {
        currentEditingTemplate.keywords.splice(index, 1);
        renderTemplateProps();
    }
}

function selectModule(modId) {
    currentSelectedModule = modId;
    const module = currentEditingTemplate.modules.find(m => m.id === modId);
    if (!module) return;
    
    // Switch to module tab
    const tabMod = document.getElementById('tab-prop-module');
    const tabTpl = document.getElementById('tab-prop-template');
    tabMod.className = "flex-1 py-3 text-sm font-medium border-b-2 border-primary text-primary transition-colors";
    tabTpl.className = "flex-1 py-3 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700 transition-colors";
    
    document.getElementById('prop-empty-state').classList.add('hidden');
    const container = document.getElementById('prop-form-container');
    container.classList.remove('hidden');
    
    // Highlight selected module in canvas
    document.querySelectorAll('.module-card').forEach(el => {
        el.classList.remove('border-primary', 'ring-2', 'ring-primary/20');
        el.classList.add('border-gray-200');
    });
    const moduleCard = document.querySelector(`.module-card[data-module-id="${modId}"]`);
    if (moduleCard) {
        moduleCard.classList.remove('border-gray-200');
        moduleCard.classList.add('border-primary', 'ring-2', 'ring-primary/20');
    }
    
    // Render appropriate property form based on module type
    if (module.type === 'ai_analysis') {
        renderAIAnalysisProps(module);
    } else if (module.type === 'text') {
        renderTextModuleProps(module);
    } else if (module.type === 'ai_summary') {
        renderAISummaryProps(module);
    }
}

function renderAIAnalysisProps(module) {
    const container = document.getElementById('prop-form-container');
    
    // 模拟可选的业务场景表
    const mockBusinessTables = ['材料属性表', '测试数据集', '供应商信息表', '成本分析表'];
    
    container.innerHTML = `
        <div class="space-y-4 fade-in">
            <div class="flex items-center space-x-2 text-ai-blue font-medium text-sm mb-2">
                <i class="fa-solid fa-chart-pie"></i>
                <span>AI 分析模块配置</span>
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">模块标题 <span class="text-red-500">*</span></label>
                <input type="text" value="${module.title}" onchange="updateModuleProp('${module.id}', 'title', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary">
            </div>
            
            <!-- 数据来源配置 -->
            <div class="border border-gray-200 rounded-lg p-3 bg-gray-50/50">
                <label class="block text-xs font-medium text-gray-700 mb-2">数据来源配置</label>
                
                <!-- 业务场景选择 -->
                <div class="mb-3">
                    <label class="text-xs text-gray-600 mb-1 block">业务场景 <span class="text-red-500">*</span></label>
                    <select onchange="updateModuleProp('${module.id}', 'data_source', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary bg-white">
                        ${mockBusinessTables.map(table => `
                            <option ${module.data_source === table ? 'selected' : ''}>${table}</option>
                        `).join('')}
                    </select>
                </div>
                
                <!-- 知识库开关 -->
                <div class="flex items-center justify-between mb-2 bg-white rounded px-3 py-2 border border-gray-200">
                    <div class="flex items-center">
                        <i class="fa-solid fa-book text-purple-500 mr-2"></i>
                        <span class="text-sm text-gray-700">启用知识库</span>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" ${module.knowledge_base_enabled ? 'checked' : ''} onchange="toggleModuleKnowledgeBase('${module.id}', this.checked)" class="sr-only peer">
                        <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-500"></div>
                    </label>
                </div>
                
                <!-- 知识库表选择（仅当启用知识库时显示） -->
                <div id="kb-tables-${module.id}" class="${module.knowledge_base_enabled ? '' : 'hidden'}">
                    <label class="text-xs text-gray-600 mb-1 block">知识库数据表</label>
                    <div class="bg-white border border-gray-200 rounded p-2 max-h-32 overflow-y-auto text-sm">
                        ${['材料知识库', '工艺知识库', '标准规范库', '案例库'].map(kb => `
                            <label class="flex items-center py-1 hover:bg-gray-50 px-2 rounded cursor-pointer">
                                <input type="checkbox" ${(module.knowledge_base_tables || []).includes(kb) ? 'checked' : ''} onchange="toggleModuleKBTable('${module.id}', '${kb}', this.checked)" class="mr-2 accent-purple-500"> 
                                <span class="text-gray-700">${kb}</span>
                            </label>
                        `).join('')}
                    </div>
                    <p class="text-[10px] text-gray-400 mt-1"><i class="fa-solid fa-info-circle mr-1"></i>查询时会同时检索结构化数据和知识库</p>
                </div>
            </div>
            
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">分析描述 / Prompt <span class="text-red-500">*</span></label>
                <div class="relative">
                    <textarea id="ai-prompt-${module.id}" onchange="updateModuleProp('${module.id}', 'prompt', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary h-28 resize-none font-mono text-[13px]">${module.prompt || ''}</textarea>
                    <button onclick="insertParam('ai-prompt-${module.id}')" class="absolute right-2 bottom-2 text-xs text-param-orange bg-orange-50 px-2 py-1 rounded border border-orange-200 hover:bg-orange-100" title="插入动态参数">
                        { } 插入参数
                    </button>
                </div>
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-2">输出形式</label>
                <div class="flex space-x-4 mb-2">
                    <label class="flex items-center text-sm text-gray-600">
                        <input type="checkbox" ${module.output_types?.includes('text') ? 'checked' : ''} onchange="toggleOutputType('${module.id}', 'text', this.checked)" class="mr-1 accent-primary"> 文本分析
                    </label>
                    <label class="flex items-center text-sm text-gray-600">
                        <input type="checkbox" ${module.output_types?.includes('chart') ? 'checked' : ''} onchange="toggleOutputType('${module.id}', 'chart', this.checked)" class="mr-1 accent-primary"> 图表
                    </label>
                </div>
                <div class="bg-gray-50 p-2 rounded border border-gray-200">
                    <label class="block text-[11px] font-medium text-gray-500 mb-1">图表类型偏好</label>
                    <select onchange="updateModuleProp('${module.id}', 'chart_type', this.value)" class="w-full border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-primary">
                        <option ${module.chart_type === '自动推荐' ? 'selected' : ''}>自动推荐</option>
                        <option ${module.chart_type === '雷达图' ? 'selected' : ''}>雷达图</option>
                        <option ${module.chart_type === '柱状图' ? 'selected' : ''}>柱状图</option>
                        <option ${module.chart_type === '折线图' ? 'selected' : ''}>折线图</option>
                        <option ${module.chart_type === '数据表格' ? 'selected' : ''}>数据表格</option>
                    </select>
                </div>
            </div>
        </div>
    `;
}

function renderTextModuleProps(module) {
    const container = document.getElementById('prop-form-container');
    container.innerHTML = `
        <div class="space-y-4 fade-in">
            <div class="flex items-center space-x-2 text-gray-600 font-medium text-sm mb-2">
                <i class="fa-solid fa-align-left"></i>
                <span>文本模块配置</span>
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">模块标题</label>
                <input type="text" value="${module.title}" onchange="updateModuleProp('${module.id}', 'title', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary">
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-2">富文本内容</label>
                <div id="text-editor-${module.id}" class="border border-gray-200 rounded" style="min-height: 300px;">
                    ${module.content || ''}
                </div>
                <p class="text-[10px] text-gray-400 mt-1">
                    <i class="fa-solid fa-lightbulb mr-1"></i>
                    提示：输入 <code class="bg-gray-100 px-1 rounded">{{</code> 可插入动态参数
                </p>
            </div>
        </div>
    `;
    
    // Initialize Quill editor
    setTimeout(() => {
        const editorContainer = document.getElementById(`text-editor-${module.id}`);
        if (editorContainer && window.Quill) {
            quillEditor = new Quill(`#text-editor-${module.id}`, {
                theme: 'snow',
                placeholder: '请输入文本内容...',
                modules: {
                    toolbar: [
                        [{ 'header': [1, 2, 3, 4, false] }],
                        ['bold', 'italic', 'underline'],
                        [{ 'color': [] }, { 'background': [] }],
                        [{ 'align': [] }],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        ['link', 'image'],
                        ['clean']
                    ]
                }
            });
            
            // Set initial content
            quillEditor.root.innerHTML = module.content || '';
            
            // Update on change
            quillEditor.on('text-change', () => {
                updateModuleProp(module.id, 'content', quillEditor.root.innerHTML);
                // Update canvas preview
                const moduleCard = document.querySelector(`.module-card[data-module-id="${module.id}"] .prose`);
                if (moduleCard) {
                    moduleCard.innerHTML = quillEditor.root.innerHTML;
                }
            });
        }
    }, 100);
}

function renderAISummaryProps(module) {
    const container = document.getElementById('prop-form-container');
    
    // Get all AI analysis modules for selection
    const aiAnalysisModules = currentEditingTemplate.modules.filter(m => m.type === 'ai_analysis');
    
    const sourceModulesHtml = aiAnalysisModules.length > 0 ? aiAnalysisModules.map(m => `
        <label class="flex items-start py-2 px-3 hover:bg-gray-50 rounded cursor-pointer">
            <input type="checkbox" ${module.source_modules?.includes(m.id) ? 'checked' : ''} onchange="toggleSourceModule('${module.id}', '${m.id}', this.checked)" class="mt-1 mr-2 accent-primary">
            <div class="flex-1">
                <div class="text-sm font-medium text-gray-700">${m.title}</div>
                <div class="text-xs text-gray-400 truncate">${m.prompt || '未配置Prompt'}</div>
            </div>
        </label>
    `).join('') : '<p class="text-sm text-amber-600 bg-amber-50 p-3 rounded border border-amber-200"><i class="fa-solid fa-exclamation-triangle mr-1"></i> 请先添加 AI 分析模块</p>';
    
    container.innerHTML = `
        <div class="space-y-4 fade-in">
            <div class="flex items-center space-x-2 text-ai-purple font-medium text-sm mb-2">
                <i class="fa-solid fa-wand-magic-sparkles"></i>
                <span>AI 总结模块配置</span>
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">模块标题</label>
                <input type="text" value="${module.title}" onchange="updateModuleProp('${module.id}', 'title', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary">
            </div>
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-2">总结来源 <span class="text-red-500">*</span></label>
                <div class="border border-gray-200 rounded max-h-48 overflow-y-auto">
                    ${sourceModulesHtml}
                </div>
                <p class="text-[10px] text-gray-400 mt-1">勾选需要纳入总结范围的 AI 分析模块</p>
            </div>
            
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">总结要求 / Prompt <span class="text-red-500">*</span></label>
                <div class="relative">
                    <textarea id="summary-prompt-${module.id}" onchange="updateModuleProp('${module.id}', 'prompt', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary h-28 resize-none font-mono text-[13px]" placeholder="例如：综合以上分析结果，给出最终推荐建议...">${module.prompt || ''}</textarea>
                    <button onclick="insertParam('summary-prompt-${module.id}')" class="absolute right-2 bottom-2 text-xs text-param-orange bg-orange-50 px-2 py-1 rounded border border-orange-200 hover:bg-orange-100" title="插入动态参数">
                        { } 插入参数
                    </button>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-xs font-medium text-gray-700 mb-1">最少字数</label>
                    <input type="number" value="${module.output_length?.min || 100}" onchange="updateModuleOutputLength('${module.id}', 'min', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary" min="50">
                </div>
                <div>
                    <label class="block text-xs font-medium text-gray-700 mb-1">最多字数</label>
                    <input type="number" value="${module.output_length?.max || 500}" onchange="updateModuleOutputLength('${module.id}', 'max', this.value)" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary" min="100">
                </div>
            </div>
        </div>
    `;
}

function updateModuleProp(moduleId, prop, value) {
    const module = currentEditingTemplate.modules.find(m => m.id === moduleId);
    if (!module) return;
    
    module[prop] = value;
    
    // Update canvas if title changed
    if (prop === 'title') {
        renderEditorCanvas();
        selectModule(moduleId); // Re-select to maintain selection state
    }
}

function toggleOutputType(moduleId, type, checked) {
    const module = currentEditingTemplate.modules.find(m => m.id === moduleId);
    if (!module) return;
    
    if (!module.output_types) module.output_types = [];
    
    if (checked && !module.output_types.includes(type)) {
        module.output_types.push(type);
    } else if (!checked) {
        module.output_types = module.output_types.filter(t => t !== type);
    }
}

function toggleSourceModule(moduleId, sourceId, checked) {
    const module = currentEditingTemplate.modules.find(m => m.id === moduleId);
    if (!module) return;
    
    if (!module.source_modules) module.source_modules = [];
    
    if (checked && !module.source_modules.includes(sourceId)) {
        module.source_modules.push(sourceId);
    } else if (!checked) {
        module.source_modules = module.source_modules.filter(id => id !== sourceId);
    }
}

function updateModuleOutputLength(moduleId, minOrMax, value) {
    const module = currentEditingTemplate.modules.find(m => m.id === moduleId);
    if (!module) return;
    
    if (!module.output_length) module.output_length = { min: 100, max: 500 };
    module.output_length[minOrMax] = parseInt(value) || 0;
}

// 知识库开关切换
function toggleModuleKnowledgeBase(moduleId, enabled) {
    const module = currentEditingTemplate.modules.find(m => m.id === moduleId);
    if (!module) return;
    
    module.knowledge_base_enabled = enabled;
    
    // 重新渲染以显示/隐藏知识库表选择
    if (module.type === 'ai_analysis') {
        renderAIAnalysisProps(module);
    } else if (module.type === 'ai_summary') {
        renderAISummaryProps(module);
    }
    
    // 重新选中该模块以保持UI状态
    currentSelectedModule = moduleId;
}

// 切换知识库表选择
function toggleModuleKBTable(moduleId, tableName, checked) {
    const module = currentEditingTemplate.modules.find(m => m.id === moduleId);
    if (!module) return;
    
    if (!module.knowledge_base_tables) module.knowledge_base_tables = [];
    
    if (checked && !module.knowledge_base_tables.includes(tableName)) {
        module.knowledge_base_tables.push(tableName);
    } else if (!checked) {
        module.knowledge_base_tables = module.knowledge_base_tables.filter(t => t !== tableName);
    }
}

function insertParam(textareaId) {
    const textarea = document.getElementById(textareaId);
    if (!textarea) return;
    
    if (!currentEditingTemplate.params || currentEditingTemplate.params.length === 0) {
        showToast('暂无可用参数，请先在参数管理中添加', 'error');
        openParamManager();
        return;
    }
    
    // Create param picker
    const picker = document.createElement('div');
    picker.className = 'fixed inset-0 bg-black/20 z-[60] flex items-center justify-center';
    picker.onclick = (e) => {
        if (e.target === picker) picker.remove();
    };
    
    picker.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl p-4 max-w-md w-full mx-4">
            <h4 class="font-bold text-gray-800 mb-3">选择参数</h4>
            <div class="space-y-2 max-h-64 overflow-y-auto">
                ${currentEditingTemplate.params.map(p => `
                    <button onclick="insertParamValue('${textareaId}', '${p.name}'); event.target.closest('.fixed').remove();" class="w-full text-left px-3 py-2 hover:bg-blue-50 rounded border border-gray-200 hover:border-primary transition-colors">
                        <div class="font-medium text-sm text-gray-800">{{${p.name}}}</div>
                        <div class="text-xs text-gray-500">${p.description || '无描述'}</div>
                    </button>
                `).join('')}
            </div>
            <button onclick="this.closest('.fixed').remove()" class="mt-3 w-full py-2 text-sm text-gray-600 hover:text-gray-800">取消</button>
        </div>
    `;
    
    document.body.appendChild(picker);
}

function insertParamValue(textareaId, paramName) {
    const textarea = document.getElementById(textareaId);
    if (!textarea) return;
    
    const cursorPos = textarea.selectionStart;
    const textBefore = textarea.value.substring(0, cursorPos);
    const textAfter = textarea.value.substring(cursorPos);
    
    textarea.value = textBefore + `{{${paramName}}}` + textAfter;
    textarea.focus();
    textarea.selectionStart = textarea.selectionEnd = cursorPos + paramName.length + 4;
    
    // Trigger change event
    textarea.dispatchEvent(new Event('change'));
}

// ==========================================
// PARAMETER MANAGER DRAWER
// ==========================================
function openParamManager() {
    const drawer = document.getElementById('drawer-param-manager');
    
    drawer.innerHTML = `
        <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
            <h3 class="font-bold text-gray-800 flex items-center">
                <i class="fa-solid fa-sliders mr-2 text-primary"></i>
                动态参数管理
            </h3>
            <button onclick="closeParamManager()" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
        
        <div class="flex-1 overflow-y-auto p-4" id="param-list-container">
            ${renderParamList()}
        </div>
        
        <div class="p-4 border-t border-gray-200 bg-gray-50">
            <button onclick="addParameter()" class="w-full py-2 bg-primary hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center">
                <i class="fa-solid fa-plus mr-2"></i> 添加参数
            </button>
        </div>
    `;
    
    drawer.classList.remove('translate-x-full');
}

function closeParamManager() {
    const drawer = document.getElementById('drawer-param-manager');
    drawer.classList.add('translate-x-full');
}

function renderParamList() {
    if (!currentEditingTemplate.params || currentEditingTemplate.params.length === 0) {
        return '<div class="text-center py-10 text-gray-400 text-sm">暂无参数<br/>点击下方添加</div>';
    }
    
    return currentEditingTemplate.params.map(param => `
        <div class="bg-white border border-gray-200 rounded-lg p-4 mb-3 shadow-sm">
            <div class="flex items-start justify-between mb-3">
                <div class="flex-1">
                    <input type="text" value="${param.name}" onchange="updateParam('${param.id}', 'name', this.value)" class="font-medium text-gray-800 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-primary outline-none w-full mb-1" placeholder="参数名称">
                    <div class="text-xs text-gray-400 font-mono">ID: ${param.id}</div>
                </div>
                <button onclick="deleteParameter('${param.id}')" class="text-gray-400 hover:text-red-500 ml-2" title="删除参数">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
            
            <div class="space-y-2">
                <div>
                    <label class="block text-xs font-medium text-gray-600 mb-1">参数类型</label>
                    <select onchange="updateParam('${param.id}', 'type', this.value)" class="w-full border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-primary">
                        <option value="text" ${param.type === 'text' ? 'selected' : ''}>文本</option>
                        <option value="number" ${param.type === 'number' ? 'selected' : ''}>数字</option>
                        <option value="date" ${param.type === 'date' ? 'selected' : ''}>日期</option>
                        <option value="select" ${param.type === 'select' ? 'selected' : ''}>单选</option>
                        <option value="multiselect" ${param.type === 'multiselect' ? 'selected' : ''}>多选</option>
                    </select>
                </div>
                
                <div>
                    <label class="block text-xs font-medium text-gray-600 mb-1">参数描述</label>
                    <input type="text" value="${param.description || ''}" onchange="updateParam('${param.id}', 'description', this.value)" class="w-full border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-primary" placeholder="对用户的提示说明">
                </div>
                
                <div class="flex items-center space-x-4">
                    <label class="flex items-center text-sm text-gray-600">
                        <input type="checkbox" ${param.required ? 'checked' : ''} onchange="updateParam('${param.id}', 'required', this.checked)" class="mr-1 accent-primary"> 必填
                    </label>
                    <div class="flex-1">
                        <input type="text" value="${param.defaultValue || ''}" onchange="updateParam('${param.id}', 'defaultValue', this.value)" class="w-full border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-primary" placeholder="默认值(选填)">
                    </div>
                </div>
                
                ${(param.type === 'select' || param.type === 'multiselect') ? `
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">选项列表</label>
                        <div class="space-y-1" id="options-${param.id}">
                            ${(param.options || []).map((opt, idx) => `
                                <div class="flex items-center space-x-2">
                                    <input type="text" value="${opt}" onchange="updateParamOption('${param.id}', ${idx}, this.value)" class="flex-1 border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-primary">
                                    <button onclick="removeParamOption('${param.id}', ${idx})" class="text-red-400 hover:text-red-600 text-xs">
                                        <i class="fa-solid fa-xmark"></i>
                                    </button>
                                </div>
                            `).join('')}
                        </div>
                        <button onclick="addParamOption('${param.id}')" class="mt-1 text-xs text-primary hover:text-blue-600">
                            <i class="fa-solid fa-plus mr-1"></i>添加选项
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function addParameter() {
    if (!currentEditingTemplate.params) currentEditingTemplate.params = [];
    
    const newParam = {
        id: 'param_' + Date.now(),
        name: '新参数',
        type: 'text',
        description: '',
        required: false,
        defaultValue: '',
        options: []
    };
    
    currentEditingTemplate.params.push(newParam);
    document.getElementById('param-list-container').innerHTML = renderParamList();
}

function deleteParameter(paramId) {
    if (!confirm('确定要删除此参数吗？已在模块中使用的引用将失效。')) return;
    
    const index = currentEditingTemplate.params.findIndex(p => p.id === paramId);
    if (index > -1) {
        currentEditingTemplate.params.splice(index, 1);
        document.getElementById('param-list-container').innerHTML = renderParamList();
        showToast('参数已删除', 'success');
    }
}

function updateParam(paramId, prop, value) {
    const param = currentEditingTemplate.params.find(p => p.id === paramId);
    if (!param) return;
    
    param[prop] = value;
    
    // If type changed, re-render to show/hide options
    if (prop === 'type') {
        document.getElementById('param-list-container').innerHTML = renderParamList();
    }
}

function addParamOption(paramId) {
    const param = currentEditingTemplate.params.find(p => p.id === paramId);
    if (!param) return;
    
    if (!param.options) param.options = [];
    param.options.push('新选项');
    
    document.getElementById('param-list-container').innerHTML = renderParamList();
}

function updateParamOption(paramId, optionIndex, value) {
    const param = currentEditingTemplate.params.find(p => p.id === paramId);
    if (!param || !param.options) return;
    
    param.options[optionIndex] = value;
}

function removeParamOption(paramId, optionIndex) {
    const param = currentEditingTemplate.params.find(p => p.id === paramId);
    if (!param || !param.options) return;
    
    param.options.splice(optionIndex, 1);
    document.getElementById('param-list-container').innerHTML = renderParamList();
}

// ==========================================
// TEMPLATE PREVIEW MODAL
// ==========================================
function openTemplatePreview() {
    if (!currentEditingTemplate) return;
    
    if (!currentEditingTemplate.params || currentEditingTemplate.params.length === 0) {
        showToast('此模板暂无动态参数，将直接预览', 'info');
        showPreviewStep2({});
        return;
    }
    
    showPreviewStep1();
}

function showPreviewStep1() {
    const modal = document.getElementById('modal-template-preview');
    
    const paramsFormHtml = currentEditingTemplate.params.map(param => {
        let inputHtml = '';
        
        if (param.type === 'text') {
            inputHtml = `<input type="text" id="preview-param-${param.id}" value="${param.defaultValue || ''}" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary" placeholder="${param.description || ''}">`;
        } else if (param.type === 'number') {
            inputHtml = `<input type="number" id="preview-param-${param.id}" value="${param.defaultValue || ''}" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary" placeholder="${param.description || ''}">`;
        } else if (param.type === 'date') {
            inputHtml = `<input type="date" id="preview-param-${param.id}" value="${param.defaultValue || ''}" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary">`;
        } else if (param.type === 'select') {
            inputHtml = `
                <select id="preview-param-${param.id}" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary">
                    ${(param.options || []).map(opt => `<option value="${opt}" ${opt === param.defaultValue ? 'selected' : ''}>${opt}</option>`).join('')}
                </select>
            `;
        } else if (param.type === 'multiselect') {
            inputHtml = `
                <div class="border border-gray-200 rounded p-2 max-h-32 overflow-y-auto">
                    ${(param.options || []).map(opt => `
                        <label class="flex items-center py-1">
                            <input type="checkbox" value="${opt}" class="preview-param-${param.id} mr-2 accent-primary"> ${opt}
                        </label>
                    `).join('')}
                </div>
            `;
        }
        
        return `
            <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                    ${param.name} ${param.required ? '<span class="text-red-500">*</span>' : ''}
                </label>
                ${inputHtml}
                ${param.description ? `<p class="text-xs text-gray-400 mt-1">${param.description}</p>` : ''}
            </div>
        `;
    }).join('');
    
    modal.innerHTML = `
        <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col">
            <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <h3 class="text-lg font-bold text-gray-800 flex items-center">
                    <i class="fa-solid fa-eye mr-2 text-primary"></i>
                    模板预览 - 第 1 步：输入样本参数
                </h3>
                <button onclick="closeTemplatePreview()" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            
            <div class="flex-1 overflow-y-auto p-6">
                <p class="text-sm text-gray-500 mb-4">请填写以下参数值，预览系统将使用这些值渲染报告：</p>
                ${paramsFormHtml}
            </div>
            
            <div class="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
                <button onclick="closeTemplatePreview()" class="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm">取消</button>
                <button onclick="generatePreview()" class="px-6 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors">
                    <i class="fa-solid fa-wand-magic-sparkles mr-2"></i>生成预览
                </button>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
    setTimeout(() => modal.classList.remove('opacity-0'), 10);
}

function generatePreview() {
    // Collect parameter values
    const paramValues = {};
    
    currentEditingTemplate.params.forEach(param => {
        const input = document.getElementById(`preview-param-${param.id}`);
        
        if (param.type === 'multiselect') {
            const checkboxes = document.querySelectorAll(`.preview-param-${param.id}:checked`);
            paramValues[param.name] = Array.from(checkboxes).map(cb => cb.value);
        } else if (input) {
            paramValues[param.name] = input.value;
        }
        
        // Validate required fields
        if (param.required && !paramValues[param.name]) {
            showToast(`请填写必填参数: ${param.name}`, 'error');
            return;
        }
    });
    
    showPreviewStep2(paramValues);
}

function showPreviewStep2(paramValues) {
    const modal = document.getElementById('modal-template-preview');
    
    // Replace params in template content
    const previewContent = generatePreviewContent(paramValues);
    
    modal.innerHTML = `
        <div class="bg-white w-full h-full overflow-hidden flex flex-col">
            <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50 shrink-0">
                <h3 class="text-lg font-bold text-gray-800 flex items-center">
                    <i class="fa-solid fa-eye mr-2 text-primary"></i>
                    模板预览
                </h3>
                <button onclick="closeTemplatePreview()" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            
            <div class="flex-1 overflow-y-auto p-8 bg-gray-100">
                <div class="max-w-4xl mx-auto bg-white shadow-md border border-gray-200 px-12 py-16">
                    ${previewContent}
                </div>
            </div>
            
            <div class="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end shrink-0">
                <button onclick="closeTemplatePreview()" class="px-6 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors">
                    关闭预览
                </button>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        
        // 初始化demo图表
        initializeDemoCharts();
    }, 10);
}

// 初始化预览中的demo图表
function initializeDemoCharts() {
    // 雷达图
    const radarCharts = document.querySelectorAll('.demo-chart-radar');
    radarCharts.forEach(chartDom => {
        if (window.echarts) {
            const myChart = echarts.init(chartDom);
            const option = {
                color: ['#4361ee', '#2ecc71', '#f39c12'],
                tooltip: {},
                legend: { data: ['钛合金TC4', '超高强度钢 300M', '钛铝合金'], bottom: 0 },
                radar: {
                    indicator: [
                        { name: '抗拉强度', max: 2200 },
                        { name: '屈服强度', max: 2000 },
                        { name: '延伸率', max: 20 },
                        { name: '耐腐蚀', max: 10 },
                        { name: '比强度', max: 100 }
                    ],
                    radius: '60%'
                },
                series: [{
                    type: 'radar',
                    data: [
                        { value: [950, 880, 14, 9.5, 90], name: '钛合金TC4', areaStyle: {color: 'rgba(67, 97, 238, 0.2)'} },
                        { value: [1950, 1650, 9, 4.0, 65], name: '超高强度钢 300M', areaStyle: {color: 'rgba(46, 204, 113, 0.2)'} },
                        { value: [1100, 950, 8, 7.5, 85], name: '钛铝合金', areaStyle: {color: 'rgba(243, 156, 18, 0.2)'} }
                    ]
                }]
            };
            myChart.setOption(option);
        }
    });
    
    // 柱状图
    const barCharts = document.querySelectorAll('.demo-chart-bar');
    barCharts.forEach(chartDom => {
        if (window.echarts) {
            const myChart = echarts.init(chartDom);
            const option = {
                color: ['#4361ee'],
                tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                xAxis: { 
                    type: 'category', 
                    data: ['钛合金TC4', '超高强度钢 300M', '钛铝合金', '铝合金7075', '镁合金AZ91'] 
                },
                yAxis: { type: 'value', name: '密度 (g/cm³)' },
                series: [{
                    name: '密度',
                    type: 'bar',
                    data: [4.5, 7.9, 3.9, 2.8, 1.8],
                    itemStyle: {
                        borderRadius: [4, 4, 0, 0]
                    }
                }]
            };
            myChart.setOption(option);
        }
    });
    
    // 折线图
    const lineCharts = document.querySelectorAll('.demo-chart-line');
    lineCharts.forEach(chartDom => {
        if (window.echarts) {
            const myChart = echarts.init(chartDom);
            const option = {
                color: ['#4361ee', '#2ecc71'],
                tooltip: { trigger: 'axis' },
                legend: { data: ['钛合金TC4', '超高强度钢 300M'], bottom: 0 },
                xAxis: { 
                    type: 'category', 
                    data: ['室温', '200℃', '400℃', '600℃', '800℃'] 
                },
                yAxis: { type: 'value', name: '强度保持率 (%)' },
                series: [
                    {
                        name: '钛合金TC4',
                        type: 'line',
                        data: [100, 95, 88, 75, 58],
                        smooth: true
                    },
                    {
                        name: '超高强度钢 300M',
                        type: 'line',
                        data: [100, 92, 80, 62, 40],
                        smooth: true
                    }
                ]
            };
            myChart.setOption(option);
        }
    });
    
    // 数据表格 - 不需要echarts，已在HTML中生成
}

function generatePreviewContent(paramValues) {
    let html = `
        <div class="text-center mb-10">
            <h1 class="text-3xl font-bold text-gray-900 mb-4">${replaceParams(currentEditingTemplate.name, paramValues)}</h1>
            <p class="text-gray-500">预览生成时间：${new Date().toLocaleString('zh-CN', {hour12:false})}</p>
        </div>
    `;
    
    currentEditingTemplate.outline.forEach(chapter => {
        const chapterNumber = generateChapterNumber(chapter, currentEditingTemplate.outline);
        html += `<div class="mb-10"><h2 class="text-2xl font-bold border-b border-gray-200 pb-2 mb-4">${chapterNumber}. ${chapter.title}</h2>`;
        
        const chapterModules = currentEditingTemplate.modules.filter(m => m.chapterId === chapter.id);
        
        chapterModules.forEach(module => {
            if (module.type === 'text') {
                html += `<div class="prose prose-sm max-w-none mb-6">${replaceParams(module.content, paramValues)}</div>`;
            } else if (module.type === 'ai_analysis') {
                // 生成实际案例数据demo
                html += `
                    <div class="mb-6 relative ai-block">
                        <div class="absolute -left-6 top-1 text-ai-blue"><i class="fa-solid fa-wand-magic-sparkles text-sm"></i></div>
                        <div class="flex items-start justify-between mb-3">
                            <h3 class="text-lg font-bold">${module.title}</h3>
                            <button onclick="openThinkingProcess('ai_analysis')" class="text-xs text-gray-500 hover:text-primary flex items-center px-2 py-1 hover:bg-blue-50 rounded transition-colors" title="查看AI思考过程">
                                <i class="fa-solid fa-brain mr-1"></i> 查看思考过程
                            </button>
                        </div>
                        ${generateAIDemoAnalysisContent(module, paramValues)}
                    </div>
                `;
            } else if (module.type === 'ai_summary') {
                // 生成实际总结demo
                html += `
                    <div class="mb-6 relative ai-block">
                        <div class="absolute -left-6 top-1 text-ai-purple"><i class="fa-solid fa-brain text-sm"></i></div>
                        <div class="flex items-start justify-between mb-3">
                            <h3 class="text-lg font-bold">${module.title}</h3>
                            <button onclick="openThinkingProcess('ai_summary')" class="text-xs text-gray-500 hover:text-purple-600 flex items-center px-2 py-1 hover:bg-purple-50 rounded transition-colors" title="查看AI思考过程">
                                <i class="fa-solid fa-brain mr-1"></i> 查看思考过程
                            </button>
                        </div>
                        ${generateAIDemoSummaryContent(module, paramValues)}
                    </div>
                `;
            }
        });
        
        html += `</div>`;
    });
    
    return html;
}

function replaceParams(text, paramValues) {
    if (!text) return text;
    
    let result = text;
    Object.keys(paramValues).forEach(paramName => {
        const regex = new RegExp(`{{${paramName}}}`, 'g');
        result = result.replace(regex, `<span class="text-param-orange font-medium bg-orange-50 px-1 rounded">${paramValues[paramName]}</span>`);
    });
    
    return result;
}

function closeTemplatePreview() {
    const modal = document.getElementById('modal-template-preview');
    modal.classList.add('opacity-0');
    setTimeout(() => {
        modal.classList.add('hidden');
        modal.innerHTML = '';
    }, 300);
}

// ==========================================
// MY REPORTS VIEW
// ==========================================
function renderQuickTags() {
    const container = document.getElementById('quick-template-tags');
    // Keep the "常用模板：" span, clear others
    Array.from(container.children).forEach(c => {
        if(c.tagName !== 'SPAN') c.remove();
    });

    mockTemplates.filter(t => t.status === 'published').forEach(tpl => {
        const tag = document.createElement('button');
        tag.className = "px-3 py-1 rounded-full bg-white border border-gray-200 text-xs text-gray-600 hover:border-primary hover:text-primary hover:bg-blue-50 transition-colors whitespace-nowrap shadow-sm";
        tag.innerText = tpl.name;
        tag.onclick = () => {
            const input = document.getElementById('report-demand-input');
            input.value = `帮我生成一份关于【${tpl.name}】的报告`;
            input.focus();
        };
        container.appendChild(tag);
    });
}

function renderHistoryReports() {
    const list = document.getElementById('history-reports-list');
    const emptyState = document.getElementById('history-empty');
    
    list.innerHTML = '';
    
    if (mockHistoryReports.length === 0) {
        list.parentElement.classList.add('hidden');
        emptyState.classList.remove('hidden');
        return;
    }

    list.parentElement.classList.remove('hidden');
    emptyState.classList.add('hidden');

    mockHistoryReports.forEach(rep => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-50 transition-colors group";
        tr.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center cursor-pointer" onclick="openReportDetail('${rep.id}')">
                    <div class="w-8 h-8 rounded bg-blue-50 text-primary flex items-center justify-center mr-3 shrink-0">
                        <i class="fa-regular fa-file-lines"></i>
                    </div>
                    <span class="text-sm font-medium text-gray-800 group-hover:text-primary transition-colors">${rep.name}</span>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                ${rep.updateTime}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="openReportDetail('${rep.id}')" class="text-primary hover:text-blue-800 mr-3">查看</button>
                <button class="text-gray-400 hover:text-gray-800 mr-3">下载</button>
                <button class="text-gray-400 hover:text-red-500">删除</button>
            </td>
        `;
        list.appendChild(tr);
    });
}

function submitReportDemand() {
    const input = document.getElementById('report-demand-input');
    const val = input.value.trim();
    if(!val) {
        showToast('请先描述您的报告需求', 'error');
        return;
    }

    const matchArea = document.getElementById('report-match-area');
    matchArea.classList.remove('hidden');
    
    // AI智能参数解析和提取
    const extractedParams = extractParamsFromDemand(val);
    
    const paramForm = document.getElementById('report-param-form');
    
    // 根据模板参数动态生成表单
    const template = mockTemplates.find(t => t.status === 'published'); // 简化处理，使用第一个发布的模板
    if (!template || !template.params) {
        paramForm.innerHTML = '<p class="text-sm text-gray-500">该模板暂无需要填写的参数</p>';
        return;
    }
    
    let formHtml = '';
    template.params.forEach(param => {
        const autoFilledValue = extractedParams[param.name] || param.defaultValue || '';
        const isAutoFilled = !!extractedParams[param.name];
        
        formHtml += `
            <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">
                    ${param.name} ${param.required ? '<span class="text-red-500">*</span>' : ''}
                </label>
                <input type="text" 
                    id="param-${param.id}" 
                    value="${autoFilledValue}" 
                    class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-gray-400" 
                    placeholder="${param.description || '请输入' + param.name}">
                ${isAutoFilled ? '<p class="text-[10px] text-green-600 mt-1 flex items-center"><i class="fa-solid fa-wand-magic-sparkles mr-1"></i>已从您的描述中自动提取</p>' : ''}
            </div>
        `;
    });
    
    paramForm.innerHTML = formHtml;
}

// 从用户描述中智能提取参数值
function extractParamsFromDemand(demandText) {
    const extracted = {};
    
    // 零件名称提取规则
    const partNamePatterns = [
        /帮我生成(.+?)零部件选材报告/,
        /帮我生成(.+?)的零部件选材报告/,
        /帮我生成(.+?)选材报告/,
        /(.+?)零部件选材/,
        /(.+?)的选材/,
        /关于(.+?)的报告/
    ];
    
    for (const pattern of partNamePatterns) {
        const match = demandText.match(pattern);
        if (match && match[1]) {
            let partName = match[1].trim();
            // 清理可能的冗余词汇
            partName = partName.replace(/一份|一个|的/, '');
            extracted['零件名称'] = partName;
            break;
        }
    }
    
    // 应用场景提取
    const scenePatterns = [
        /应用于(.+?)的/,
        /用在(.+?)上/,
        /(.+?)领域/
    ];
    
    for (const pattern of scenePatterns) {
        const match = demandText.match(pattern);
        if (match && match[1]) {
            extracted['应用场景'] = match[1].trim();
            break;
        }
    }
    
    // 减重比例提取
    const weightPattern = /减重(\d+)%|轻量化(\d+)%/;
    const weightMatch = demandText.match(weightPattern);
    if (weightMatch) {
        extracted['目标减重比例'] = (weightMatch[1] || weightMatch[2]) + '%';
    }
    
    return extracted;
}

function changeTemplate() {
    showToast('切换模板功能开发中...', 'info');
}

function startGenerateReport() {
    // 获取所有参数值
    const template = mockTemplates.find(t => t.status === 'published');
    if (!template || !template.params) {
        showToast('模板配置异常', 'error');
        return;
    }
    
    const paramValues = {};
    let allValid = true;
    
    template.params.forEach(param => {
        const input = document.getElementById(`param-${param.id}`);
        if (input) {
            const value = input.value.trim();
            if (param.required && !value) {
                showToast(`请填写必填参数：${param.name}`, 'error');
                allValid = false;
                return;
            }
            paramValues[param.name] = value;
        }
    });
    
    if (!allValid) return;

    const btn = document.getElementById('btn-generate-report');
    const btnText = document.getElementById('generate-btn-text');
    btn.disabled = true;
    btn.classList.add('opacity-80', 'cursor-not-allowed');
    btnText.innerHTML = '报告生成中 <span class="loading-dots"></span>';
    
    setTimeout(() => {
        btn.disabled = false;
        btn.classList.remove('opacity-80', 'cursor-not-allowed');
        btnText.innerHTML = '生成报告';
        
        // Open Detail View with simulated newly generated data
        const firstParamValue = Object.values(paramValues)[0] || '涡轮叶片';
        openReportDetail('new', firstParamValue, true); // 添加第三个参数表示是生成过程
    }, 1500);
}

// ==========================================
// REPORT DETAIL VIEW
// ==========================================
function openReportDetail(repId, paramVal = '涡轮叶片', showGenerationProcess = false) {
    const view = document.getElementById('view-report-detail');
    view.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-full');
    view.classList.add('translate-y-0');
    
    // Reset Edit Mode
    isReportEditMode = false;
    updateReportEditUI();

    const titleInput = document.getElementById('report-detail-title');
    titleInput.value = `${paramVal} — 零部件选材报告`;

    // Render TOC
    const toc = document.getElementById('report-toc');
    toc.innerHTML = `
        <a href="#ch1" class="block px-3 py-1.5 text-sm text-primary bg-blue-50 font-medium rounded mb-1">1. 报告概述</a>
        <a href="#ch2" class="block px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded mb-1">2. 候选材料分析</a>
        <a href="#ch3" class="block px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded">3. 综合评估与推荐</a>
    `;

    // Render Content
    const content = document.getElementById('report-viewer-content');
    
    if (showGenerationProcess) {
        // 显示生成过程
        renderGenerationProcess(content, paramVal);
    } else {
        // 直接显示完整报告
        renderCompleteReport(content, paramVal);
    }
}

// 渲染报告生成过程（带实时演示）
function renderGenerationProcess(container, paramVal) {
    container.innerHTML = `
        <div class="text-center mb-10">
            <h1 class="text-3xl font-bold text-gray-900 border-none pb-0 mb-4">${paramVal} — 零部件选材报告</h1>
            <p class="text-gray-500">生成中...  <i class="fa-solid fa-spinner fa-spin ml-2"></i></p>
        </div>

        <div id="ch1" class="mb-10">
            <h2 class="text-2xl font-bold border-b border-gray-200 pb-2 mb-4">1. 报告概述</h2>
            <div class="editable-block">
                <p class="text-gray-700 leading-relaxed indent-8">本报告针对 <span class="font-bold">${paramVal}</span> 的选材需求，结合材料物性数据库，从力学性能、加工性能和成本等维度进行深入分析，旨在推荐最符合设计要求的基础材料。在极端工作环境下，材料需具备高强度、优异的抗疲劳性能以及良好的耐腐蚀性。</p>
            </div>
        </div>

        <div id="ch2" class="mb-10">
            <h2 class="text-2xl font-bold border-b border-gray-200 pb-2 mb-4">2. 候选材料分析</h2>
            <div class="relative ai-block report-module group" id="ai-module-1" data-module-id="module-analysis-1" data-module-type="ai_analysis">
                <div class="absolute -left-6 top-1 text-ai-blue" title="AI 生成模块"><i class="fa-solid fa-wand-magic-sparkles text-sm"></i></div>
                
                <!-- 悬浮工具栏 -->
                <div class="absolute -top-2 right-0 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center space-x-1 bg-white border border-gray-200 rounded-lg shadow-lg px-2 py-1">
                    <button onclick="openThinkingProcess('ai_analysis')" class="text-xs text-gray-600 hover:text-primary flex items-center px-2 py-1 hover:bg-blue-50 rounded transition-colors" title="查看思考过程">
                        <i class="fa-solid fa-brain mr-1"></i> 思考过程
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="openModuleConfig('module-analysis-1')" class="text-xs text-gray-600 hover:text-primary flex items-center px-2 py-1 hover:bg-blue-50 rounded transition-colors" title="查看AI配置">
                        <i class="fa-solid fa-sliders mr-1"></i> AI配置
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="regenerateModule('module-analysis-1')" class="text-xs text-gray-600 hover:text-green-600 flex items-center px-2 py-1 hover:bg-green-50 rounded transition-colors" title="重新生成">
                        <i class="fa-solid fa-rotate-right mr-1"></i> 重新生成
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="deleteModule('module-analysis-1')" class="text-xs text-gray-600 hover:text-red-600 flex items-center px-2 py-1 hover:bg-red-50 rounded transition-colors" title="删除模块">
                        <i class="fa-regular fa-trash-can mr-1"></i> 删除
                    </button>
                </div>
                
                <div class="flex items-start justify-between mb-3">
                    <h3 class="text-lg font-bold">2.1 性能指标横向对比</h3>
                </div>
                
                <!-- AI思考中状态 -->
                <div class="ai-thinking-placeholder bg-blue-50 border-2 border-dashed border-blue-200 rounded-lg p-8 text-center">
                    <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
                    <p class="text-blue-600 font-medium mb-2"><i class="fa-solid fa-brain mr-2"></i>AI 正在思考...</p>
                    <p class="text-sm text-blue-500">正在分析材料性能数据并生成对比图表</p>
                </div>
            </div>
        </div>

        <div id="ch3" class="mb-10">
            <h2 class="text-2xl font-bold border-b border-gray-200 pb-2 mb-4">3. 综合评估与推荐</h2>
            <div class="relative ai-block report-module group" id="ai-module-2" data-module-id="module-summary-1" data-module-type="ai_summary">
                <div class="absolute -left-6 top-1 text-ai-purple" title="AI 总结模块"><i class="fa-solid fa-brain text-sm"></i></div>
                
                <!-- 悬浮工具栏 -->
                <div class="absolute -top-2 right-0 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center space-x-1 bg-white border border-gray-200 rounded-lg shadow-lg px-2 py-1">
                    <button onclick="openThinkingProcess('ai_summary')" class="text-xs text-gray-600 hover:text-purple-600 flex items-center px-2 py-1 hover:bg-purple-50 rounded transition-colors" title="查看思考过程">
                        <i class="fa-solid fa-brain mr-1"></i> 思考过程
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="openModuleConfig('module-summary-1')" class="text-xs text-gray-600 hover:text-purple-600 flex items-center px-2 py-1 hover:bg-purple-50 rounded transition-colors" title="查看AI配置">
                        <i class="fa-solid fa-sliders mr-1"></i> AI配置
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="regenerateModule('module-summary-1')" class="text-xs text-gray-600 hover:text-green-600 flex items-center px-2 py-1 hover:bg-green-50 rounded transition-colors" title="重新生成">
                        <i class="fa-solid fa-rotate-right mr-1"></i> 重新生成
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="deleteModule('module-summary-1')" class="text-xs text-gray-600 hover:text-red-600 flex items-center px-2 py-1 hover:bg-red-50 rounded transition-colors" title="删除模块">
                        <i class="fa-regular fa-trash-can mr-1"></i> 删除
                    </button>
                </div>
                
                <div class="flex items-start justify-between mb-3">
                    <h3 class="text-lg font-bold invisible">占位</h3>
                </div>
                
                <!-- 等待前置模块 -->
                <div class="ai-waiting-placeholder bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
                    <i class="fa-solid fa-hourglass-half text-3xl text-gray-300 mb-4"></i>
                    <p class="text-gray-500">等待前序分析模块完成...</p>
                </div>
            </div>
        </div>
    `;
    
    // 模拟AI模块依次生成
    setTimeout(() => {
        generateAIModule1(paramVal);
    }, 1500);
}

// 生成AI分析模块
function generateAIModule1(paramVal) {
    const module = document.getElementById('ai-module-1');
    const placeholder = module.querySelector('.ai-thinking-placeholder');
    
    placeholder.innerHTML = `
        <p class="text-gray-700 leading-relaxed indent-8 mb-4">基于系统数据检索，我们筛选出 <strong>钛合金 TC4</strong> 与 <strong>超高强度钢 300M</strong> 作为主要候选材料。以下为两者的核心物理与力学性能对比雷达图：</p>
        
        <div class="relative">
            <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 relative chart-container">
                <div id="report-radar-chart" class="w-full h-[350px]"></div>
            </div>
        </div>
    `;
    
    // 初始化图表
    setTimeout(() => {
        const chartDom = document.getElementById('report-radar-chart');
        if(chartDom && window.echarts) {
            const myChart = echarts.init(chartDom);
            const option = {
                color: ['#4361ee', '#2ecc71'],
                tooltip: {},
                legend: { data: ['钛合金TC4', '超高强度钢 300M'], bottom: 0 },
                radar: {
                    indicator: [
                        { name: '抗拉强度', max: 2200 },
                        { name: '屈服强度', max: 2000 },
                        { name: '延伸率', max: 20 },
                        { name: '耐腐蚀', max: 10 },
                        { name: '比强度', max: 100 }
                    ],
                    radius: '60%'
                },
                series: [{
                    type: 'radar',
                    data: [
                        { value: [950, 880, 14, 9.5, 90], name: '钛合金TC4', areaStyle: {color: 'rgba(67, 97, 238, 0.2)'} },
                        { value: [1950, 1650, 9, 4.0, 65], name: '超高强度钢 300M', areaStyle: {color: 'rgba(46, 204, 113, 0.2)'} }
                    ]
                }]
            };
            myChart.setOption(option);
        }
        
        showToast('AI分析模块生成完成', 'success');
        
        // 继续生成总结模块
        setTimeout(() => {
            generateAIModule2(paramVal);
        }, 1000);
    }, 300);
}

// 生成AI总结模块
function generateAIModule2(paramVal) {
    const module = document.getElementById('ai-module-2');
    const placeholder = module.querySelector('.ai-waiting-placeholder');
    
    // 先显示思考中
    placeholder.className = 'ai-thinking-placeholder bg-purple-50 border-2 border-dashed border-purple-200 rounded-lg p-8 text-center';
    placeholder.innerHTML = `
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mb-4"></div>
        <p class="text-purple-600 font-medium mb-2"><i class="fa-solid fa-brain mr-2"></i>AI 正在思考...</p>
        <p class="text-sm text-purple-500">正在综合分析结果并生成推荐结论</p>
    `;
    
    setTimeout(() => {
        placeholder.outerHTML = `
            <div class="bg-purple-50/50 border border-purple-100 rounded-lg p-5 editable-block">
                <p class="text-gray-800 leading-relaxed mb-3">综合上述材料性能对比分析，针对 <span class="font-bold text-primary">${paramVal}</span> 的应用场景，给出以下推荐结论：</p>
                <ul class="list-disc pl-5 space-y-2 text-gray-700">
                    <li><strong>首选推荐：超高强度钢 300M。</strong> 理由：在需要承受极端应力和高载荷的涡轮核心部件中，300M 钢提供了无可替代的屈服强度和抗拉极限，能最大程度保证结构安全性。</li>
                    <li><strong>备选推荐：钛合金 TC4。</strong> 理由：若设计对整体重量有严格限制（如需减重 20% 以上），可考虑在非核心承力区采用 TC4，其优异的比强度能较好平衡重量与强度需求。</li>
                    <li><strong>风险提示：</strong> 300M 钢的耐腐蚀性相对较弱，建议在后期加工中增加表面防腐涂层处理工艺。</li>
                </ul>
            </div>
        `;
        
        showToast('报告生成完成！', 'success');
        
        // 更新生成时间
        const timeEl = document.querySelector('#report-viewer-content h1 + p');
        if (timeEl) {
            timeEl.innerHTML = `生成时间：${new Date().toLocaleString('zh-CN', {hour12:false})}`;
        }
    }, 2000);
}

// 直接渲染完整报告
function renderCompleteReport(container, paramVal) {
    container.innerHTML = `
        <div class="text-center mb-10">
            <h1 class="text-3xl font-bold text-gray-900 border-none pb-0 mb-4">${paramVal} — 零部件选材报告</h1>
            <p class="text-gray-500">生成时间：${new Date().toLocaleString('zh-CN', {hour12:false})}</p>
        </div>

        <div id="ch1" class="mb-10">
            <h2 class="text-2xl font-bold border-b border-gray-200 pb-2 mb-4">1. 报告概述</h2>
            <div class="editable-block">
                <p class="text-gray-700 leading-relaxed indent-8">本报告针对 <span class="font-bold">${paramVal}</span> 的选材需求，结合材料物性数据库，从力学性能、加工性能和成本等维度进行深入分析，旨在推荐最符合设计要求的基础材料。在极端工作环境下，材料需具备高强度、优异的抗疲劳性能以及良好的耐腐蚀性。</p>
            </div>
        </div>

        <div id="ch2" class="mb-10">
            <h2 class="text-2xl font-bold border-b border-gray-200 pb-2 mb-4">2. 候选材料分析</h2>
            <div class="relative ai-block report-module group" data-module-id="module-analysis-1" data-module-type="ai_analysis">
                <div class="absolute -left-6 top-1 text-ai-blue" title="AI 生成模块"><i class="fa-solid fa-wand-magic-sparkles text-sm"></i></div>
                
                <!-- 悬浮工具栏 -->
                <div class="absolute -top-2 right-0 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center space-x-1 bg-white border border-gray-200 rounded-lg shadow-lg px-2 py-1">
                    <button onclick="openThinkingProcess('ai_analysis')" class="text-xs text-gray-600 hover:text-primary flex items-center px-2 py-1 hover:bg-blue-50 rounded transition-colors" title="查看思考过程">
                        <i class="fa-solid fa-brain mr-1"></i> 思考过程
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="openModuleConfig('module-analysis-1')" class="text-xs text-gray-600 hover:text-primary flex items-center px-2 py-1 hover:bg-blue-50 rounded transition-colors" title="查看AI配置">
                        <i class="fa-solid fa-sliders mr-1"></i> AI配置
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="regenerateModule('module-analysis-1')" class="text-xs text-gray-600 hover:text-green-600 flex items-center px-2 py-1 hover:bg-green-50 rounded transition-colors" title="重新生成">
                        <i class="fa-solid fa-rotate-right mr-1"></i> 重新生成
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="deleteModule('module-analysis-1')" class="text-xs text-gray-600 hover:text-red-600 flex items-center px-2 py-1 hover:bg-red-50 rounded transition-colors" title="删除模块">
                        <i class="fa-regular fa-trash-can mr-1"></i> 删除
                    </button>
                </div>
                
                <div class="flex items-start justify-between mb-3">
                    <h3 class="text-lg font-bold">2.1 性能指标横向对比</h3>
                </div>
                <p class="text-gray-700 leading-relaxed indent-8 mb-4">基于系统数据检索，我们筛选出 <strong>钛合金 TC4</strong> 与 <strong>超高强度钢 300M</strong> 作为主要候选材料。以下为两者的核心物理与力学性能对比雷达图：</p>
                
                <div class="relative">
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 relative chart-container">
                        <div id="report-radar-chart" class="w-full h-[350px]"></div>
                    </div>
                </div>
            </div>
        </div>

        <div id="ch3" class="mb-10">
            <h2 class="text-2xl font-bold border-b border-gray-200 pb-2 mb-4">3. 综合评估与推荐</h2>
            <div class="relative ai-block report-module group" data-module-id="module-summary-1" data-module-type="ai_summary">
                <div class="absolute -left-6 top-1 text-ai-purple" title="AI 总结模块"><i class="fa-solid fa-brain text-sm"></i></div>
                
                <!-- 悬浮工具栏 -->
                <div class="absolute -top-2 right-0 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center space-x-1 bg-white border border-gray-200 rounded-lg shadow-lg px-2 py-1">
                    <button onclick="openThinkingProcess('ai_summary')" class="text-xs text-gray-600 hover:text-purple-600 flex items-center px-2 py-1 hover:bg-purple-50 rounded transition-colors" title="查看思考过程">
                        <i class="fa-solid fa-brain mr-1"></i> 思考过程
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="openModuleConfig('module-summary-1')" class="text-xs text-gray-600 hover:text-purple-600 flex items-center px-2 py-1 hover:bg-purple-50 rounded transition-colors" title="查看AI配置">
                        <i class="fa-solid fa-sliders mr-1"></i> AI配置
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="regenerateModule('module-summary-1')" class="text-xs text-gray-600 hover:text-green-600 flex items-center px-2 py-1 hover:bg-green-50 rounded transition-colors" title="重新生成">
                        <i class="fa-solid fa-rotate-right mr-1"></i> 重新生成
                    </button>
                    <div class="w-px h-4 bg-gray-300"></div>
                    <button onclick="deleteModule('module-summary-1')" class="text-xs text-gray-600 hover:text-red-600 flex items-center px-2 py-1 hover:bg-red-50 rounded transition-colors" title="删除模块">
                        <i class="fa-regular fa-trash-can mr-1"></i> 删除
                    </button>
                </div>
                
                <div class="flex items-start justify-between mb-3">
                    <h3 class="text-lg font-bold invisible">占位</h3>
                </div>
                <div class="bg-purple-50/50 border border-purple-100 rounded-lg p-5 editable-block">
                    <p class="text-gray-800 leading-relaxed mb-3">综合上述材料性能对比分析，针对 <span class="font-bold text-primary">${paramVal}</span> 的应用场景，给出以下推荐结论：</p>
                    <ul class="list-disc pl-5 space-y-2 text-gray-700">
                        <li><strong>首选推荐：超高强度钢 300M。</strong> 理由：在需要承受极端应力和高载荷的涡轮核心部件中，300M 钢提供了无可替代的屈服强度和抗拉极限，能最大程度保证结构安全性。</li>
                        <li><strong>备选推荐：钛合金 TC4。</strong> 理由：若设计对整体重量有严格限制（如需减重 20% 以上），可考虑在非核心承力区采用 TC4，其优异的比强度能较好平衡重量与强度需求。</li>
                        <li><strong>风险提示：</strong> 300M 钢的耐腐蚀性相对较弱，建议在后期加工中增加表面防腐涂层处理工艺。</li>
                    </ul>
                </div>
            </div>
        </div>
    `;

    // Init Echarts
    setTimeout(() => {
        const chartDom = document.getElementById('report-radar-chart');
        if(chartDom && window.echarts) {
            const myChart = echarts.init(chartDom);
            const option = {
                color: ['#4361ee', '#2ecc71'],
                tooltip: {},
                legend: { data: ['钛合金TC4', '超高强度钢 300M'], bottom: 0 },
                radar: {
                    indicator: [
                        { name: '抗拉强度', max: 2200 },
                        { name: '屈服强度', max: 2000 },
                        { name: '延伸率', max: 20 },
                        { name: '耐腐蚀', max: 10 },
                        { name: '比强度', max: 100 }
                    ],
                    radius: '60%'
                },
                series: [{
                    type: 'radar',
                    data: [
                        { value: [950, 880, 14, 9.5, 90], name: '钛合金TC4', areaStyle: {color: 'rgba(67, 97, 238, 0.2)'} },
                        { value: [1950, 1650, 9, 4.0, 65], name: '超高强度钢 300M', areaStyle: {color: 'rgba(46, 204, 113, 0.2)'} }
                    ]
                }]
            };
            myChart.setOption(option);
        }
    }, 300);
}

function closeReportDetail() {
    const view = document.getElementById('view-report-detail');
    view.classList.add('opacity-0', 'pointer-events-none', 'translate-y-full');
    view.classList.remove('translate-y-0');
}

let isReportEditMode = false;
function toggleReportEditMode() {
    isReportEditMode = !isReportEditMode;
    updateReportEditUI();
}

function updateReportEditUI() {
    const btnEdit = document.getElementById('btn-report-edit');
    const btnSave = document.getElementById('btn-report-save');
    const content = document.getElementById('report-viewer-content');
    
    if (isReportEditMode) {
        btnEdit.classList.add('bg-blue-50', 'text-primary', 'border-blue-200');
        btnEdit.classList.remove('text-gray-600', 'border-gray-200');
        btnEdit.innerHTML = `<i class="fa-solid fa-pen-to-square mr-1.5"></i> <span>退出编辑</span>`;
        btnSave.classList.remove('hidden');
        btnSave.classList.add('flex');
        
        // 启用文本编辑功能
        content.querySelectorAll('.editable-block p, .editable-block li, .editable-block ul').forEach(el => {
            el.contentEditable = "true";
            el.classList.add('hover:bg-yellow-50', 'transition-colors', 'outline-none', 'focus:bg-yellow-100', 'focus:ring-2', 'focus:ring-yellow-300', 'rounded', 'px-1');
            
            // 文本选中时显示富文本工具栏
            el.addEventListener('mouseup', showTextToolbar);
            el.addEventListener('input', () => {
                document.getElementById('save-indicator').classList.remove('hidden');
            });
        });
        
        // 标题也可编辑
        content.querySelectorAll('h1, h2, h3').forEach(el => {
            el.contentEditable = "true";
            el.classList.add('hover:bg-yellow-50', 'transition-colors', 'outline-none', 'focus:bg-yellow-100');
            el.addEventListener('input', () => {
                document.getElementById('save-indicator').classList.remove('hidden');
            });
        });
        
        // 显示图表编辑工具栏
        content.querySelectorAll('.chart-container').forEach(el => {
            el.classList.add('editable-chart');
            const toolbar = el.querySelector('.chart-edit-toolbar');
            if (!toolbar) {
                const toolbarHtml = `
                    <div class="chart-edit-toolbar absolute top-2 right-2 bg-white border border-gray-200 text-gray-600 text-xs rounded shadow-lg flex z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="changeChartType(this)" class="px-3 py-2 hover:bg-gray-50 border-r border-gray-100 flex items-center" title="修改图表类型">
                            <i class="fa-solid fa-chart-column mr-1.5"></i> 图表类型
                        </button>
                        <button onclick="changeChartColor(this)" class="px-3 py-2 hover:bg-gray-50 border-r border-gray-100 flex items-center" title="修改配色">
                            <i class="fa-solid fa-palette mr-1.5"></i> 配色
                        </button>
                        <button onclick="deleteChart(this)" class="px-3 py-2 hover:bg-red-50 hover:text-red-600 flex items-center" title="删除图表">
                            <i class="fa-regular fa-trash-can mr-1.5"></i> 删除
                        </button>
                    </div>
                `;
                el.insertAdjacentHTML('afterbegin', toolbarHtml);
            }
            el.parentElement.classList.add('group');
        });
        
        // 显示AI模块操作按钮
        content.querySelectorAll('.ai-block').forEach(el => {
            const moduleToolbar = el.querySelector('.module-toolbar');
            if (!moduleToolbar) {
                const toolbarHtml = `
                    <div class="module-toolbar absolute -right-2 top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="regenerateAIModule(this)" class="w-8 h-8 bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded shadow text-blue-500 hover:text-blue-600 transition-colors" title="AI 重新生成此模块">
                            <i class="fa-solid fa-rotate text-sm"></i>
                        </button>
                        <button onclick="deleteModule(this)" class="w-8 h-8 bg-white hover:bg-red-50 border border-gray-200 hover:border-red-300 rounded shadow text-gray-500 hover:text-red-600 transition-colors" title="删除此模块">
                            <i class="fa-regular fa-trash-can text-sm"></i>
                        </button>
                    </div>
                `;
                el.style.position = 'relative';
                el.insertAdjacentHTML('afterbegin', toolbarHtml);
            }
            el.classList.add('group');
        });
        
    } else {
        btnEdit.classList.remove('bg-blue-50', 'text-primary', 'border-blue-200');
        btnEdit.classList.add('text-gray-600', 'border-gray-200');
        btnEdit.innerHTML = `<i class="fa-solid fa-pen-to-square mr-1.5"></i> <span>编辑</span>`;
        btnSave.classList.add('hidden');
        btnSave.classList.remove('flex');
        
        // 禁用所有编辑功能
        content.querySelectorAll('[contentEditable="true"]').forEach(el => {
            el.contentEditable = "false";
            el.classList.remove('hover:bg-yellow-50', 'transition-colors', 'outline-none', 'focus:bg-yellow-100', 'focus:ring-2', 'focus:ring-yellow-300', 'rounded', 'px-1');
            el.removeEventListener('mouseup', showTextToolbar);
        });
        
        // 隐藏所有工具栏
        content.querySelectorAll('.chart-edit-toolbar, .module-toolbar').forEach(el => el.remove());
        content.querySelectorAll('.group').forEach(el => el.classList.remove('group'));
        
        // 隐藏文本工具栏
        hideTextToolbar();
    }
}

// 显示文本编辑工具栏
let currentTextToolbar = null;
function showTextToolbar(e) {
    const selection = window.getSelection();
    if (!selection.toString().trim()) {
        hideTextToolbar();
        return;
    }
    
    hideTextToolbar(); // 先隐藏之前的
    
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    
    const toolbar = document.createElement('div');
    toolbar.id = 'text-edit-toolbar';
    toolbar.className = 'fixed bg-gray-800 text-white text-xs rounded-lg shadow-lg flex items-center p-1 z-50 gap-0.5';
    toolbar.style.left = rect.left + 'px';
    toolbar.style.top = (rect.top - 40) + 'px';
    
    toolbar.innerHTML = `
        <button onclick="formatText('bold')" class="px-2 py-1 hover:bg-gray-700 rounded" title="加粗"><i class="fa-solid fa-bold"></i></button>
        <button onclick="formatText('italic')" class="px-2 py-1 hover:bg-gray-700 rounded" title="斜体"><i class="fa-solid fa-italic"></i></button>
        <button onclick="formatText('underline')" class="px-2 py-1 hover:bg-gray-700 rounded" title="下划线"><i class="fa-solid fa-underline"></i></button>
        <div class="w-px h-4 bg-gray-600 mx-1"></div>
        <button onclick="formatText('fontSize', '12px')" class="px-2 py-1 hover:bg-gray-700 rounded" title="小字号">A</button>
        <button onclick="formatText('fontSize', '16px')" class="px-2 py-1 hover:bg-gray-700 rounded" title="中字号"><span class="text-sm">A</span></button>
        <button onclick="formatText('fontSize', '20px')" class="px-2 py-1 hover:bg-gray-700 rounded" title="大字号"><span class="text-base">A</span></button>
        <div class="w-px h-4 bg-gray-600 mx-1"></div>
        <input type="color" id="text-color-picker" onchange="formatText('foreColor', this.value)" class="w-6 h-6 cursor-pointer rounded" title="文字颜色">
        <input type="color" id="bg-color-picker" value="#ffff00" onchange="formatText('backColor', this.value)" class="w-6 h-6 cursor-pointer rounded ml-1" title="背景颜色">
    `;
    
    document.body.appendChild(toolbar);
    currentTextToolbar = toolbar;
    
    // 点击外部隐藏工具栏
    setTimeout(() => {
        document.addEventListener('click', hideTextToolbar);
    }, 100);
}

function hideTextToolbar() {
    if (currentTextToolbar) {
        currentTextToolbar.remove();
        currentTextToolbar = null;
    }
    document.removeEventListener('click', hideTextToolbar);
}

function formatText(command, value) {
    document.execCommand(command, false, value);
    document.getElementById('save-indicator').classList.remove('hidden');
}

// 图表编辑功能
function changeChartType(btn) {
    showToast('图表类型切换功能开发中...', 'info');
    document.getElementById('save-indicator').classList.remove('hidden');
}

function changeChartColor(btn) {
    showToast('图表配色修改功能开发中...', 'info');
    document.getElementById('save-indicator').classList.remove('hidden');
}

function deleteChart(btn) {
    if (confirm('确定要删除这个图表吗？')) {
        const chartContainer = btn.closest('.chart-container').parentElement;
        chartContainer.remove();
        showToast('图表已删除', 'success');
        document.getElementById('save-indicator').classList.remove('hidden');
    }
}

// AI模块编辑功能
function regenerateAIModule(btn) {
    const moduleBlock = btn.closest('.ai-block');
    showToast('正在重新生成模块内容...', 'info');
    
    // 显示加载状态
    const originalContent = moduleBlock.innerHTML;
    moduleBlock.innerHTML = `
        <div class="flex items-center justify-center py-12">
            <div class="text-center">
                <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent mb-3"></div>
                <p class="text-sm text-gray-600">AI正在重新生成内容...</p>
            </div>
        </div>
    `;
    
    setTimeout(() => {
        moduleBlock.innerHTML = originalContent;
        showToast('模块内容已重新生成', 'success');
        document.getElementById('save-indicator').classList.remove('hidden');
    }, 2000);
}

function deleteModule(btn) {
    if (confirm('确定要删除这个模块吗？')) {
        const moduleBlock = btn.closest('.ai-block').parentElement;
        moduleBlock.remove();
        showToast('模块已删除', 'success');
        document.getElementById('save-indicator').classList.remove('hidden');
    }
}

function saveReportEdits() {
    showToast('报告修改已保存', 'success');
    document.getElementById('save-indicator').classList.add('hidden');
}

function downloadReport(type) {
    showToast(`正在生成 ${type.toUpperCase()} 文件...`, 'info');
    setTimeout(() => {
        showToast(`${type.toUpperCase()} 文件下载成功`, 'success');
    }, 1500);
}

// ==========================================
// THINKING PROCESS DRAWER (AI思考过程)
// ==========================================
function openThinkingProcess(moduleType) {
    const drawer = document.getElementById('drawer-thinking-process');
    
    // 生成模拟思考过程
    const thinkingSteps = generateMockThinkingProcess(moduleType, '');
    
    const typeInfo = moduleType === 'ai_analysis' 
        ? { title: 'AI 分析模块', icon: 'fa-chart-pie', color: 'blue' }
        : { title: 'AI 总结模块', icon: 'fa-wand-magic-sparkles', color: 'purple' };
    
    const stepsHtml = thinkingSteps.map(step => {
        let iconClass, bgColor;
        switch(step.type) {
            case 'success':
                iconClass = 'fa-circle-check';
                bgColor = 'bg-green-50 border-green-200 text-green-700';
                break;
            case 'error':
                iconClass = 'fa-circle-xmark';
                bgColor = 'bg-red-50 border-red-200 text-red-700';
                break;
            case 'processing':
                iconClass = 'fa-spinner fa-spin';
                bgColor = 'bg-blue-50 border-blue-200 text-blue-700';
                break;
            case 'data':
                iconClass = 'fa-database';
                bgColor = 'bg-purple-50 border-purple-200 text-purple-700';
                break;
            case 'chart':
                iconClass = 'fa-chart-bar';
                bgColor = 'bg-orange-50 border-orange-200 text-orange-700';
                break;
            default:
                iconClass = 'fa-info-circle';
                bgColor = 'bg-gray-50 border-gray-200 text-gray-700';
        }
        
        return `
            <div class="flex items-start space-x-3 p-3 rounded-lg border ${bgColor}">
                <i class="fa-solid ${iconClass} mt-0.5 shrink-0"></i>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium">${step.message}</p>
                    <p class="text-xs opacity-70 mt-0.5">${step.time}</p>
                </div>
            </div>
        `;
    }).join('');
    
    drawer.innerHTML = `
        <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-${typeInfo.color}-50">
            <h3 class="font-bold text-gray-800 flex items-center">
                <i class="fa-solid ${typeInfo.icon} mr-2 text-${typeInfo.color}-500"></i>
                ${typeInfo.title} - 思考过程
            </h3>
            <button onclick="closeThinkingProcess()" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-white rounded-full transition-colors">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
        
        <div class="flex-1 overflow-y-auto p-4">
            <div class="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <p class="text-sm text-gray-600">
                    <i class="fa-solid fa-lightbulb mr-2 text-yellow-500"></i>
                    以下为AI模块的推理和执行过程，展示了从需求理解到结果生成的完整链路。
                </p>
            </div>
            
            <div class="space-y-3">
                ${stepsHtml}
            </div>
        </div>
        
        <div class="p-4 border-t border-gray-200 bg-gray-50">
            <button onclick="closeThinkingProcess()" class="w-full py-2 bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-lg text-sm font-medium transition-colors">
                关闭
            </button>
        </div>
    `;
    
    drawer.classList.remove('translate-x-full');
}

function closeThinkingProcess() {
    const drawer = document.getElementById('drawer-thinking-process');
    drawer.classList.add('translate-x-full');
}

// ==========================================
// MODULE CONFIG DRAWER (模块AI配置查看与编辑)
// ==========================================

// 存储当前报告生成时的参数值
let currentReportParams = {
    '零件名称': '涡轮叶片',
    '应用场景': '航空发动机涡轮段',
    '性能要求': '耐高温、高强度、抗疲劳'
};

function openModuleConfig(moduleId) {
    const drawer = document.getElementById('drawer-module-config');
    const moduleEl = document.querySelector(`[data-module-id="${moduleId}"]`);
    const moduleType = moduleEl.getAttribute('data-module-type');
    
    // 根据模块类型获取模拟配置
    const moduleConfig = getModuleConfigData(moduleId, moduleType);
    
    const typeInfo = moduleType === 'ai_analysis' 
        ? { title: 'AI 分析模块', icon: 'fa-chart-pie', color: 'blue' }
        : { title: 'AI 总结模块', icon: 'fa-wand-magic-sparkles', color: 'purple' };
    
    drawer.innerHTML = `
        <div class="flex items-center justify-between p-4 border-b border-gray-200 bg-${typeInfo.color}-50">
            <h3 class="font-bold text-gray-800 flex items-center">
                <i class="fa-solid ${typeInfo.icon} mr-2 text-${typeInfo.color}-500"></i>
                ${typeInfo.title} - AI配置
            </h3>
            <button onclick="closeModuleConfig()" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-white rounded-full transition-colors">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
        
        <div class="flex-1 overflow-y-auto p-4">
            <div class="mb-4 p-3 bg-${typeInfo.color}-50 border border-${typeInfo.color}-200 rounded-lg">
                <p class="text-sm text-gray-700">
                    <i class="fa-solid fa-info-circle mr-2 text-${typeInfo.color}-500"></i>
                    以下为该模块的AI配置信息，参数值为生成报告时填充的实际值
                </p>
            </div>
            
            <!-- 模块基本信息 -->
            <div class="mb-4">
                <label class="block text-xs font-medium text-gray-700 mb-2">模块名称</label>
                <input type="text" value="${moduleConfig.title}" class="w-full border border-gray-200 rounded px-3 py-2 text-sm bg-gray-50" readonly>
            </div>
            
            <!-- 数据来源配置 -->
            ${renderDataSourceConfig(moduleConfig, typeInfo.color)}
            
            <!-- AI Prompt -->
            <div class="mb-4">
                <label class="block text-xs font-medium text-gray-700 mb-2">
                    ${moduleType === 'ai_analysis' ? '分析描述 / Prompt' : '总结要求 / Prompt'}
                </label>
                <textarea id="module-config-prompt" class="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary h-32 resize-none font-mono text-[13px]">${moduleConfig.prompt}</textarea>
                <p class="text-[10px] text-gray-500 mt-1">
                    <i class="fa-solid fa-info-circle mr-1"></i>
                    参数已自动填充为生成时的实际值
                </p>
            </div>
            
            <!-- 使用的参数 (只读显示) -->
            ${renderUsedParams(moduleConfig)}
        </div>
        
        <div class="p-4 border-t border-gray-200 bg-gray-50 space-y-2">
            <button onclick="regenerateModuleFromConfig('${moduleId}')" class="w-full py-2.5 bg-${typeInfo.color}-500 hover:bg-${typeInfo.color}-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center">
                <i class="fa-solid fa-rotate-right mr-2"></i> 根据当前配置重新生成
            </button>
            <button onclick="closeModuleConfig()" class="w-full py-2 bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-lg text-sm font-medium transition-colors">
                关闭
            </button>
        </div>
    `;
    
    drawer.classList.remove('translate-x-full');
}

function closeModuleConfig() {
    const drawer = document.getElementById('drawer-module-config');
    drawer.classList.add('translate-x-full');
}

// 获取模块配置数据（模拟）
function getModuleConfigData(moduleId, moduleType) {
    if (moduleType === 'ai_analysis') {
        return {
            title: '性能指标横向对比',
            data_source: '材料物性数据库',
            knowledge_base_enabled: true,
            knowledge_base_tables: ['材料知识库', '工艺知识库'],
            prompt: `请根据零件名称"{{零件名称}}"和应用场景"{{应用场景}}"，从数据库中筛选出最合适的候选材料，并对它们的核心性能指标（抗拉强度、屈服强度、延伸率、耐腐蚀性、比强度）进行横向对比分析，生成雷达图。

要求：
1. 至少筛选2-3种主流候选材料
2. 对比维度需包含力学性能、物理性能和工艺性能
3. 生成数据可视化图表
4. 给出简要的性能分析说明`,
            usedParams: ['零件名称', '应用场景']
        };
    } else {
        return {
            title: '综合评估与推荐',
            data_source: '',
            knowledge_base_enabled: true,
            knowledge_base_tables: ['标准规范库', '案例库'],
            prompt: `综合前面的材料性能分析结果，针对"{{零件名称}}"在"{{应用场景}}"中的实际应用，给出最终的材料选型推荐意见。

要求：
1. 明确首选推荐材料及理由
2. 给出备选方案
3. 指出潜在风险和注意事项
4. 结合性能要求"{{性能要求}}"进行综合评估`,
            usedParams: ['零件名称', '应用场景', '性能要求']
        };
    }
}

// 渲染数据来源配置
function renderDataSourceConfig(config, color) {
    if (config.data_source) {
        return `
            <div class="border border-gray-200 rounded-lg p-3 bg-gray-50/50 mb-4">
                <label class="block text-xs font-medium text-gray-700 mb-2">数据来源配置</label>
                
                <!-- 业务场景 -->
                <div class="mb-3">
                    <label class="text-xs text-gray-600 mb-1 block">业务场景</label>
                    <input type="text" value="${config.data_source}" class="w-full border border-gray-200 rounded px-3 py-2 text-sm bg-white" readonly>
                </div>
                
                ${renderKnowledgeBaseConfig(config, color)}
            </div>
        `;
    } else {
        return `
            <div class="border border-gray-200 rounded-lg p-3 bg-gray-50/50 mb-4">
                <label class="block text-xs font-medium text-gray-700 mb-2">补充数据来源（可选）</label>
                
                <!-- 业务场景 -->
                <div class="mb-3">
                    <label class="text-xs text-gray-600 mb-1 block">业务场景</label>
                    <input type="text" value="不使用" class="w-full border border-gray-200 rounded px-3 py-2 text-sm bg-gray-100 text-gray-500" readonly>
                </div>
                
                ${renderKnowledgeBaseConfig(config, color)}
            </div>
        `;
    }
}

// 渲染知识库配置
function renderKnowledgeBaseConfig(config, color) {
    if (config.knowledge_base_enabled) {
        return `
            <!-- 知识库开关 -->
            <div class="flex items-center justify-between mb-2 bg-white rounded px-3 py-2 border border-gray-200">
                <div class="flex items-center">
                    <i class="fa-solid fa-book text-purple-500 mr-2"></i>
                    <span class="text-sm text-gray-700">启用知识库</span>
                </div>
                <div class="text-sm text-green-600 font-medium">已启用</div>
            </div>
            
            <!-- 知识库表选择 -->
            <div>
                <label class="text-xs text-gray-600 mb-1 block">知识库数据表</label>
                <div class="bg-white border border-gray-200 rounded p-2 text-sm">
                    ${config.knowledge_base_tables.map(kb => `
                        <div class="flex items-center py-1 px-2">
                            <i class="fa-solid fa-check text-green-500 mr-2 text-xs"></i>
                            <span class="text-gray-700">${kb}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } else {
        return `
            <div class="flex items-center justify-between mb-2 bg-white rounded px-3 py-2 border border-gray-200">
                <div class="flex items-center">
                    <i class="fa-solid fa-book text-gray-400 mr-2"></i>
                    <span class="text-sm text-gray-700">启用知识库</span>
                </div>
                <div class="text-sm text-gray-500 font-medium">未启用</div>
            </div>
        `;
    }
}

// 渲染使用的参数
function renderUsedParams(config) {
    if (config.usedParams && config.usedParams.length > 0) {
        return `
            <div class="mb-4">
                <label class="block text-xs font-medium text-gray-700 mb-2">使用的参数</label>
                <div class="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <div class="text-xs text-orange-700 mb-2 flex items-center">
                        <i class="fa-solid fa-info-circle mr-1"></i>
                        以下参数值为生成报告时填充的实际值
                    </div>
                    ${config.usedParams.map(paramName => `
                        <div class="mb-2 last:mb-0">
                            <label class="text-xs text-gray-600 mb-0.5 block">${paramName}</label>
                            <input type="text" value="${currentReportParams[paramName] || ''}" class="w-full border border-orange-300 rounded px-2 py-1.5 text-sm bg-white" readonly>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    return '';
}

// 根据配置重新生成模块
function regenerateModuleFromConfig(moduleId) {
    closeModuleConfig();
    
    const moduleEl = document.querySelector(`[data-module-id="${moduleId}"]`);
    if (!moduleEl) return;
    
    // 显示加载状态
    showToast('正在根据配置重新生成模块...', 'info');
    
    const originalContent = moduleEl.innerHTML;
    moduleEl.innerHTML = `
        <div class="flex items-center justify-center py-12">
            <div class="text-center">
                <div class="inline-block animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent mb-3"></div>
                <p class="text-sm text-gray-600 font-medium">AI 正在重新生成...</p>
                <p class="text-xs text-gray-500 mt-1">预计需要 10-15 秒</p>
            </div>
        </div>
    `;
    
    // 模拟重新生成
    setTimeout(() => {
        moduleEl.innerHTML = originalContent;
        showToast('模块内容已重新生成完成！', 'success');
    }, 3000);
}

// 重新生成模块（从悬浮工具栏调用）
function regenerateModule(moduleId) {
    const moduleEl = document.querySelector(`[data-module-id="${moduleId}"]`);
    if (!moduleEl) return;
    
    if (!confirm('确定要重新生成该模块内容吗？将使用当前的AI配置重新生成。')) {
        return;
    }
    
    regenerateModuleFromConfig(moduleId);
}

// 删除模块（从悬浮工具栏调用）
function deleteModule(moduleId) {
    const moduleEl = document.querySelector(`[data-module-id="${moduleId}"]`);
    if (!moduleEl) return;
    
    if (!confirm('确定要删除该模块吗？此操作不可恢复。')) {
        return;
    }
    
    const parentSection = moduleEl.closest('.mb-10');
    if (parentSection) {
        parentSection.remove();
        showToast('模块已删除', 'success');
    }
}
