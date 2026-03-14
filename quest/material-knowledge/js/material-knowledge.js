// 选材知识库主逻辑文件

class MaterialKnowledgeSystem {
    constructor(data) {
        this.data = data;
        this.currentSelection = null;
        this.searchResults = [];
        this.init();
    }

    init() {
        this.renderTree();
        this.bindEvents();
        this.updateStatistics();
    }

    // 渲染树状结构
    renderTree() {
        const container = document.getElementById('tree-container');
        container.innerHTML = '';

        this.data.equipment.forEach(equipment => {
            const equipmentNode = this.createTreeNode(equipment, 1);
            container.appendChild(equipmentNode);
        });
    }

    // 创建树节点
    createTreeNode(item, level) {
        const node = document.createElement('div');
        node.className = 'tree-node';
        node.dataset.id = item.id;
        node.dataset.type = item.type;
        node.dataset.level = level;

        const hasChildren = this.hasChildren(item);
        const childCount = this.getChildCount(item);

        // 节点图标
        let emoji = '';
        switch(item.type) {
            case '装备': emoji = '📦'; break;
            case '部件': emoji = '🧩'; break;
            case '零件': emoji = '⚙️'; break;
            case '材料': emoji = '🔬'; break;
        }

        // 节点头部
        const header = document.createElement('div');
        header.className = 'tree-node-header';
        header.innerHTML = `
            ${hasChildren ? `<i class="fa-solid fa-chevron-right tree-node-icon"></i>` : '<span class="tree-node-icon"></span>'}
            <span class="tree-node-emoji">${emoji}</span>
            <span class="tree-node-label">${item.name}</span>
            ${childCount > 0 ? `<span class="tree-node-count">(${childCount})</span>` : ''}
        `;

        node.appendChild(header);

        // 子节点容器
        if (hasChildren) {
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'tree-node-children collapsed';
            
            const children = this.getChildren(item);
            children.forEach(child => {
                const childNode = this.createTreeNode(child, level + 1);
                childrenContainer.appendChild(childNode);
            });

            node.appendChild(childrenContainer);

            // 点击展开/收起
            header.querySelector('.tree-node-icon').addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleNode(node);
            });
        }

        // 点击选中节点
        header.addEventListener('click', (e) => {
            if (e.target.closest('.tree-node-icon')) return;
            this.selectNode(item);
            this.setActiveNode(header);
        });

        return node;
    }

    // 判断是否有子节点
    hasChildren(item) {
        if (item.components && item.components.length > 0) return true;
        if (item.parts && item.parts.length > 0) return true;
        if (item.materials && item.materials.length > 0) return true;
        return false;
    }

    // 获取子节点
    getChildren(item) {
        if (item.components) return item.components;
        if (item.parts) return item.parts;
        if (item.materials) return item.materials.map(m => ({...m, type: '材料'}));
        return [];
    }

    // 获取子节点数量
    getChildCount(item) {
        const children = this.getChildren(item);
        return children.length;
    }

    // 展开/收起节点
    toggleNode(node) {
        const icon = node.querySelector('.tree-node-icon');
        const childrenContainer = node.querySelector('.tree-node-children');
        
        if (childrenContainer) {
            const isCollapsed = childrenContainer.classList.contains('collapsed');
            if (isCollapsed) {
                childrenContainer.classList.remove('collapsed');
                icon.classList.add('expanded');
                childrenContainer.style.maxHeight = childrenContainer.scrollHeight + 'px';
            } else {
                childrenContainer.classList.add('collapsed');
                icon.classList.remove('expanded');
                childrenContainer.style.maxHeight = '0';
            }
        }
    }

    // 设置活动节点样式
    setActiveNode(header) {
        document.querySelectorAll('.tree-node-header').forEach(h => {
            h.classList.remove('active');
        });
        header.classList.add('active');
    }

    // 选中节点
    selectNode(item) {
        this.currentSelection = item;
        this.updateBreadcrumb(item);
        this.renderContent(item);
    }

    // 更新面包屑
    updateBreadcrumb(item) {
        const breadcrumb = document.getElementById('breadcrumb');
        const path = this.getItemPath(item);
        
        breadcrumb.innerHTML = `
            <i class="fa-solid fa-home text-primary"></i>
            ${path.map((p, i) => `
                <span class="text-gray-400">/</span>
                <span class="${i === path.length - 1 ? 'text-primary font-medium' : 'text-gray-600'}">${p.name}</span>
            `).join('')}
        `;
    }

    // 获取项目路径
    getItemPath(item) {
        const path = [item];
        let current = item;
        
        // 向上查找父节点
        while (current) {
            const parent = this.findParent(current);
            if (parent) {
                path.unshift(parent);
                current = parent;
            } else {
                break;
            }
        }
        
        return path;
    }

    // 查找父节点
    findParent(item) {
        for (const equipment of this.data.equipment) {
            if (equipment.id === item.id) return null;
            
            if (equipment.components) {
                for (const component of equipment.components) {
                    if (component.id === item.id) return equipment;
                    
                    if (component.parts) {
                        for (const part of component.parts) {
                            if (part.id === item.id) return component;
                            
                            if (part.materials) {
                                for (const material of part.materials) {
                                    if (material.id === item.id) return part;
                                }
                            }
                        }
                    }
                }
            }
        }
        return null;
    }

    // 渲染内容区域
    renderContent(item) {
        // 隐藏所有视图
        document.getElementById('welcome-view').classList.add('hidden');
        document.getElementById('equipment-view').classList.add('hidden');
        document.getElementById('component-view').classList.add('hidden');
        document.getElementById('part-view').classList.add('hidden');
        document.getElementById('material-view').classList.add('hidden');
        document.getElementById('search-results-view').classList.add('hidden');

        switch(item.type) {
            case '装备':
                this.renderEquipmentView(item);
                break;
            case '部件':
                this.renderComponentView(item);
                break;
            case '零件':
                this.renderPartView(item);
                break;
            case '材料':
                this.renderMaterialView(item);
                break;
        }
    }

    // 渲染装备视图
    renderEquipmentView(equipment) {
        const view = document.getElementById('equipment-view');
        view.classList.remove('hidden');

        const componentsHTML = equipment.components.map(comp => `
            <div class="info-card" onclick="mkSystem.selectNodeById('${comp.id}')">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="text-lg font-semibold text-gray-800">${comp.name}</h3>
                    <span class="badge badge-info">${comp.type}</span>
                </div>
                <p class="text-sm text-gray-600 mb-3">${comp.description || ''}</p>
                <div class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">零件数: <span class="font-medium text-gray-700">${comp.parts ? comp.parts.length : 0}</span></span>
                    <span class="text-gray-500">材料种类: <span class="font-medium text-gray-700">${this.countMaterials(comp)}</span></span>
                </div>
            </div>
        `).join('');

        view.innerHTML = `
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                <div class="flex items-center justify-between mb-4">
                    <h2 class="text-2xl font-bold text-gray-800">${equipment.name}</h2>
                    <span class="badge badge-primary">${equipment.type}</span>
                </div>
                <div class="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span class="text-gray-500">型号：</span>
                        <span class="text-gray-700 font-medium">${equipment.model || '-'}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">部件数：</span>
                        <span class="text-gray-700 font-medium">${equipment.components ? equipment.components.length : 0}</span>
                    </div>
                </div>
                ${equipment.description ? `<p class="mt-4 text-gray-600 text-sm">${equipment.description}</p>` : ''}
            </div>

            <h3 class="text-lg font-semibold text-gray-800 mb-4">部件列表</h3>
            <div class="card-grid">
                ${componentsHTML}
            </div>
        `;
    }

    // 渲染部件视图
    renderComponentView(component) {
        const view = document.getElementById('component-view');
        view.classList.remove('hidden');

        const partsHTML = component.parts.map(part => `
            <div class="info-card" onclick="mkSystem.selectNodeById('${part.id}')">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="text-lg font-semibold text-gray-800">${part.name}</h3>
                    <span class="badge badge-warning">${part.type}</span>
                </div>
                <p class="text-sm text-gray-600 mb-3">${part.description || ''}</p>
                <div class="flex items-center justify-between">
                    <span class="text-sm text-gray-500">可选材料: <span class="font-medium text-gray-700">${part.materials ? part.materials.length : 0}</span></span>
                    ${part.materials && part.materials.length > 0 ? `
                        <span class="text-xs text-primary font-medium">推荐: ${part.materials[0].name}</span>
                    ` : ''}
                </div>
            </div>
        `).join('');

        view.innerHTML = `
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                <div class="flex items-center justify-between mb-4">
                    <h2 class="text-2xl font-bold text-gray-800">${component.name}</h2>
                    <span class="badge badge-info">${component.type}</span>
                </div>
                <p class="text-gray-600 text-sm mb-4">${component.description || ''}</p>
                ${component.environment ? `
                    <div class="grid grid-cols-3 gap-4 text-sm bg-blue-50 p-4 rounded-lg">
                        <div>
                            <span class="text-gray-600">工作温度：</span>
                            <div class="font-medium text-gray-800">${component.environment.temperature || '-'}</div>
                        </div>
                        <div>
                            <span class="text-gray-600">压力环境：</span>
                            <div class="font-medium text-gray-800">${component.environment.pressure || '-'}</div>
                        </div>
                        <div>
                            <span class="text-gray-600">腐蚀环境：</span>
                            <div class="font-medium text-gray-800">${component.environment.corrosion || '-'}</div>
                        </div>
                    </div>
                ` : ''}
            </div>

            <h3 class="text-lg font-semibold text-gray-800 mb-4">零件列表</h3>
            <div class="card-grid">
                ${partsHTML}
            </div>
        `;
    }

    // 渲染零件视图
    renderPartView(part) {
        const view = document.getElementById('part-view');
        view.classList.remove('hidden');

        const materialsHTML = part.materials.map(material => `
            <div class="material-card ${this.currentSelection?.id === material.id ? 'active' : ''}" 
                 onclick="mkSystem.selectNodeById('${material.id}')">
                <div class="flex items-center justify-between mb-2">
                    <h4 class="text-base font-semibold text-gray-800">${material.name}</h4>
                    ${this.getRecommendationBadge(material.recommendation)}
                </div>
                <p class="text-sm text-gray-600 mb-2">${material.fullName || ''}</p>
                <div class="flex items-center justify-between mb-3">
                    <span class="badge badge-gray">${material.category}</span>
                    <span class="text-xs text-gray-500">${material.standard}</span>
                </div>
                <div class="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div>
                        <span class="text-gray-500">抗拉强度：</span>
                        <span class="font-medium text-gray-700">${material.mechanicalProperties.tensileStrength.value} MPa</span>
                    </div>
                    <div>
                        <span class="text-gray-500">屈服强度：</span>
                        <span class="font-medium text-gray-700">${material.mechanicalProperties.yieldStrength.value} MPa</span>
                    </div>
                    <div>
                        <span class="text-gray-500">密度：</span>
                        <span class="font-medium text-gray-700">${material.physicalProperties.density.value} g/cm³</span>
                    </div>
                    <div>
                        <span class="text-gray-500">使用温度：</span>
                        <span class="font-medium text-gray-700">${material.temperatureRange ? `${material.temperatureRange.max}°C` : '-'}</span>
                    </div>
                </div>
                <button class="w-full bg-primary-light text-primary py-2 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors">
                    查看详情
                </button>
            </div>
        `).join('');

        view.innerHTML = `
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                <div class="flex items-center justify-between mb-4">
                    <h2 class="text-2xl font-bold text-gray-800">${part.name}</h2>
                    <span class="badge badge-warning">${part.type}</span>
                </div>
                <p class="text-gray-600 text-sm mb-4">${part.description || ''}</p>
                ${part.performanceRequirements ? `
                    <div class="bg-orange-50 p-4 rounded-lg">
                        <h4 class="text-sm font-semibold text-gray-700 mb-2">性能要求</h4>
                        <div class="grid grid-cols-2 gap-3 text-sm">
                            ${Object.entries(part.performanceRequirements).map(([key, value]) => `
                                <div class="flex items-start">
                                    <i class="fa-solid fa-check-circle text-orange-500 mr-2 mt-0.5"></i>
                                    <span class="text-gray-700">${value}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>

            <h3 class="text-lg font-semibold text-gray-800 mb-4">可选材料 (${part.materials.length})</h3>
            <div class="grid grid-cols-2 gap-4">
                ${materialsHTML}
            </div>
        `;
    }

    // 渲染材料视图（中部显示）
    renderMaterialView(material) {
        const view = document.getElementById('material-view');
        view.classList.remove('hidden');

        view.innerHTML = `
            <!-- 材料基础信息栏 -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                <div class="flex items-center justify-between mb-4">
                    <div>
                        <div class="flex items-center space-x-3 mb-2">
                            <h2 class="text-2xl font-bold text-gray-800">${material.name}</h2>
                            ${this.getStatusBadge(material.status)}
                        </div>
                        <p class="text-sm text-gray-600">${material.fullName}</p>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="badge badge-info">${material.category}</span>
                        ${this.getRecommendationBadge(material.recommendation)}
                    </div>
                </div>
                <div class="grid grid-cols-4 gap-4 text-sm pt-4 border-t border-gray-100">
                    <div>
                        <span class="text-gray-500">标准号：</span>
                        <span class="text-gray-700 font-medium">${material.standard}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">拉伸强度：</span>
                        <span class="text-gray-700 font-medium">${material.mechanicalProperties.tensileStrength.value} MPa</span>
                    </div>
                    <div>
                        <span class="text-gray-500">屈服强度：</span>
                        <span class="text-gray-700 font-medium">${material.mechanicalProperties.yieldStrength.value} MPa</span>
                    </div>
                    <div>
                        <span class="text-gray-500">密度：</span>
                        <span class="text-gray-700 font-medium">${material.physicalProperties.density.value} g/cm³</span>
                    </div>
                </div>
            </div>

            <!-- Tab 标签页 -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <!-- Tab 导航 -->
                <div class="flex border-b border-gray-200">
                    <div class="material-tab active" data-tab="composition">
                        <i class="fa-solid fa-flask mr-2"></i>
                        化学成分
                    </div>
                    <div class="material-tab" data-tab="mechanical">
                        <i class="fa-solid fa-hammer mr-2"></i>
                        力学性能
                    </div>
                    <div class="material-tab" data-tab="physical">
                        <i class="fa-solid fa-atom mr-2"></i>
                        物理性能
                    </div>
                    <div class="material-tab" data-tab="process">
                        <i class="fa-solid fa-industry mr-2"></i>
                        工艺性能
                    </div>
                    <div class="material-tab" data-tab="suppliers">
                        <i class="fa-solid fa-truck mr-2"></i>
                        供应商
                    </div>
                    <div class="material-tab" data-tab="applications">
                        <i class="fa-solid fa-lightbulb mr-2"></i>
                        应用案例
                    </div>
                </div>

                <!-- Tab 内容 -->
                <div class="p-6">
                    ${this.renderMaterialTabs(material)}
                </div>
            </div>
        `;

        // 绑定Tab切换事件
        view.querySelectorAll('.material-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                view.querySelectorAll('.material-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const tabName = tab.dataset.tab;
                view.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.add('hidden');
                });
                view.querySelector(`#tab-${tabName}`).classList.remove('hidden');
            });
        });
    }

    // 渲染材料Tab内容
    renderMaterialTabs(material) {
        return `
            <!-- 化学成分 -->
            <div id="tab-composition" class="tab-content">
                <table class="property-table">
                    <thead>
                        <tr>
                            <th>元素</th>
                            <th>含量 (%)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Object.entries(material.composition).map(([element, value]) => `
                            <tr>
                                <td class="font-medium">${element}</td>
                                <td>${value}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <!-- 力学性能 -->
            <div id="tab-mechanical" class="tab-content hidden">
                <table class="property-table">
                    <thead>
                        <tr>
                            <th>性能指标</th>
                            <th>数值</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Object.entries(material.mechanicalProperties).map(([key, prop]) => `
                            <tr>
                                <td class="font-medium">${this.translateMechanicalProperty(key)}</td>
                                <td>${prop.value} ${prop.unit}${prop.condition ? ` (${prop.condition})` : ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <!-- 物理性能 -->
            <div id="tab-physical" class="tab-content hidden">
                <table class="property-table">
                    <thead>
                        <tr>
                            <th>性能指标</th>
                            <th>数值</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Object.entries(material.physicalProperties).map(([key, prop]) => `
                            <tr>
                                <td class="font-medium">${this.translatePhysicalProperty(key)}</td>
                                <td>${prop.value} ${prop.unit}${prop.temperature ? ` (@${prop.temperature})` : ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <!-- 工艺性能 -->
            <div id="tab-process" class="tab-content hidden">
                <div class="space-y-4">
                    ${Object.entries(material.processProperties).map(([key, prop]) => `
                        <div class="pb-4 border-b border-gray-100 last:border-0">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-700">${this.translateProcessProperty(key)}</span>
                                <span class="rating-stars">
                                    ${this.renderStars(prop.rating)}
                                </span>
                            </div>
                            <p class="text-xs text-gray-600">${prop.note}</p>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- 供应商 -->
            <div id="tab-suppliers" class="tab-content hidden">
                <div class="space-y-3">
                    ${material.suppliers.map(supplier => `
                        <div class="p-4 bg-gray-50 rounded-lg">
                            <h5 class="font-semibold text-gray-800 mb-2">${supplier.name}</h5>
                            <div class="space-y-1 text-sm">
                                <div class="flex items-center text-gray-600">
                                    <i class="fa-solid fa-boxes-stacked w-5 text-gray-400"></i>
                                    <span>供货形态：${supplier.form}</span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <i class="fa-solid fa-certificate w-5 text-gray-400"></i>
                                    <span>资质认证：${supplier.certification}</span>
                                </div>
                                ${supplier.contact ? `
                                    <div class="flex items-center text-gray-600">
                                        <i class="fa-solid fa-link w-5 text-gray-400"></i>
                                        <a href="http://${supplier.contact}" target="_blank" class="text-primary hover:underline">${supplier.contact}</a>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- 应用案例 -->
            <div id="tab-applications" class="tab-content hidden">
                <div class="space-y-2">
                    ${material.applications.map(app => `
                        <div class="p-3 bg-green-50 rounded-lg text-sm">
                            <div class="flex items-start">
                                <i class="fa-solid fa-check-circle text-green-500 mr-2 mt-0.5"></i>
                                <div>
                                    <div class="font-medium text-gray-800">${app.equipment} > ${app.component} > ${app.part}</div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // 辅助方法：获取推荐等级徽章
    getRecommendationBadge(recommendation) {
        const badges = {
            '首选': '<span class="recommendation-first">首选</span>',
            '备选': '<span class="recommendation-backup">备选</span>',
            '可用': '<span class="recommendation-available">可用</span>'
        };
        return badges[recommendation] || '';
    }

    // 辅助方法：获取状态徽章
    getStatusBadge(status) {
        const badges = {
            '在用': '<span class="badge badge-success">在用</span>',
            '试验中': '<span class="badge badge-warning">试验中</span>',
            '已淘汰': '<span class="badge badge-gray">已淘汰</span>'
        };
        return badges[status] || '';
    }

    // 辅助方法：渲染星级
    renderStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += `<i class="fa-solid fa-star rating-star ${i > rating ? 'empty' : ''}"></i>`;
        }
        return stars;
    }

    // 辅助方法：翻译力学性能属性
    translateMechanicalProperty(key) {
        const map = {
            tensileStrength: '抗拉强度',
            yieldStrength: '屈服强度',
            elongation: '延伸率',
            hardness: '硬度',
            impactToughness: '冲击韧性',
            fatigueLimit: '疲劳极限',
            creepStrength: '蠕变强度',
            thermalFatigueLife: '热疲劳寿命'
        };
        return map[key] || key;
    }

    // 辅助方法：翻译物理性能属性
    translatePhysicalProperty(key) {
        const map = {
            density: '密度',
            meltingPoint: '熔点',
            thermalConductivity: '热导率',
            thermalExpansion: '线膨胀系数',
            elasticModulus: '弹性模量'
        };
        return map[key] || key;
    }

    // 辅助方法：翻译工艺性能属性
    translateProcessProperty(key) {
        const map = {
            weldability: '可焊性',
            forgeability: '可锻性',
            machinability: '可切削性',
            castability: '可铸造性'
        };
        return map[key] || key;
    }

    // 辅助方法：统计材料数量
    countMaterials(component) {
        let count = 0;
        if (component.parts) {
            component.parts.forEach(part => {
                if (part.materials) {
                    count += part.materials.length;
                }
            });
        }
        return count;
    }

    // 通过ID选择节点
    selectNodeById(id) {
        const item = this.findItemById(id);
        if (item) {
            this.selectNode(item);
            this.expandToNode(id);
            
            // 设置活动节点样式
            const nodeElement = document.querySelector(`.tree-node[data-id="${id}"] > .tree-node-header`);
            if (nodeElement) {
                this.setActiveNode(nodeElement);
            }
        }
    }

    // 查找项目通过ID
    findItemById(id) {
        for (const equipment of this.data.equipment) {
            if (equipment.id === id) return equipment;
            
            if (equipment.components) {
                for (const component of equipment.components) {
                    if (component.id === id) return component;
                    
                    if (component.parts) {
                        for (const part of component.parts) {
                            if (part.id === id) return part;
                            
                            if (part.materials) {
                                for (const material of part.materials) {
                                    if (material.id === id) return {...material, type: '材料'};
                                }
                            }
                        }
                    }
                }
            }
        }
        return null;
    }

    // 展开到指定节点
    expandToNode(id) {
        const item = this.findItemById(id);
        if (!item) return;
        
        const path = this.getItemPath(item);
        path.forEach(pathItem => {
            const nodeElement = document.querySelector(`.tree-node[data-id="${pathItem.id}"]`);
            if (nodeElement) {
                const childrenContainer = nodeElement.querySelector('.tree-node-children');
                const icon = nodeElement.querySelector('.tree-node-icon');
                if (childrenContainer && childrenContainer.classList.contains('collapsed')) {
                    childrenContainer.classList.remove('collapsed');
                    if (icon) icon.classList.add('expanded');
                    childrenContainer.style.maxHeight = childrenContainer.scrollHeight + 'px';
                }
            }
        });
    }

    // 绑定事件
    bindEvents() {
        // 快速搜索
        const quickSearch = document.getElementById('quick-search');
        quickSearch.addEventListener('input', (e) => {
            this.performQuickSearch(e.target.value);
        });

        // 展开全部
        document.getElementById('expand-all-btn').addEventListener('click', () => {
            this.expandAll();
        });

        // 收起全部
        document.getElementById('collapse-all-btn').addEventListener('click', () => {
            this.collapseAll();
        });

        // 高级搜索
        document.getElementById('advanced-search-btn').addEventListener('click', () => {
            this.openAdvancedSearch();
        });

        // 关闭高级搜索
        document.getElementById('close-advanced-search').addEventListener('click', () => {
            this.closeAdvancedSearch();
        });

        // 提交高级搜索
        document.getElementById('submit-advanced-search').addEventListener('click', () => {
            this.performAdvancedSearch();
        });

        // 重置高级搜索
        document.getElementById('reset-advanced-search').addEventListener('click', () => {
            document.getElementById('advanced-search-form').reset();
        });

        // 导出
        document.getElementById('export-btn').addEventListener('click', () => {
            this.exportData();
        });
    }

    // 快速搜索
    performQuickSearch(keyword) {
        if (!keyword.trim()) {
            // 清除高亮
            this.clearHighlights();
            return;
        }

        const results = [];
        this.searchInData(this.data.equipment, keyword, results);
        
        // 高亮匹配项
        this.highlightResults(keyword);
        
        // 展开匹配项的父节点
        results.forEach(item => {
            this.expandToNode(item.id);
        });

        if (results.length === 0) {
            this.showToast('未找到相关内容，试试高级搜索');
        }
    }

    // 在数据中搜索
    searchInData(items, keyword, results) {
        items.forEach(item => {
            if (item.name.toLowerCase().includes(keyword.toLowerCase())) {
                results.push(item);
            }
            
            if (item.components) {
                this.searchInData(item.components, keyword, results);
            }
            if (item.parts) {
                this.searchInData(item.parts, keyword, results);
            }
            if (item.materials) {
                const materials = item.materials.map(m => ({...m, type: '材料'}));
                this.searchInData(materials, keyword, results);
            }
        });
    }

    // 高亮搜索结果
    highlightResults(keyword) {
        this.clearHighlights();
        
        document.querySelectorAll('.tree-node-label').forEach(label => {
            const text = label.textContent;
            const regex = new RegExp(`(${keyword})`, 'gi');
            if (regex.test(text)) {
                label.innerHTML = text.replace(regex, '<span class="highlight">$1</span>');
            }
        });
    }

    // 清除高亮
    clearHighlights() {
        document.querySelectorAll('.tree-node-label .highlight').forEach(highlight => {
            const parent = highlight.parentElement;
            parent.textContent = parent.textContent;
        });
    }

    // 展开全部
    expandAll() {
        document.querySelectorAll('.tree-node-children').forEach(container => {
            container.classList.remove('collapsed');
            container.style.maxHeight = container.scrollHeight + 'px';
        });
        document.querySelectorAll('.tree-node-icon').forEach(icon => {
            icon.classList.add('expanded');
        });
    }

    // 收起全部
    collapseAll() {
        document.querySelectorAll('.tree-node-children').forEach(container => {
            container.classList.add('collapsed');
            container.style.maxHeight = '0';
        });
        document.querySelectorAll('.tree-node-icon').forEach(icon => {
            icon.classList.remove('expanded');
        });
    }

    // 打开高级搜索
    openAdvancedSearch() {
        document.getElementById('advanced-search-modal').classList.remove('hidden');
        document.getElementById('advanced-search-modal').classList.add('flex');
    }

    // 关闭高级搜索
    closeAdvancedSearch() {
        document.getElementById('advanced-search-modal').classList.add('hidden');
        document.getElementById('advanced-search-modal').classList.remove('flex');
    }

    // 执行高级搜索
    performAdvancedSearch() {
        const filters = {
            equipment: document.getElementById('filter-equipment').value,
            component: document.getElementById('filter-component').value,
            part: document.getElementById('filter-part').value,
            categories: Array.from(document.querySelectorAll('.material-category-filter:checked')).map(cb => cb.value),
            tensileMin: parseFloat(document.getElementById('filter-tensile-min').value) || null,
            tensileMax: parseFloat(document.getElementById('filter-tensile-max').value) || null,
            yieldMin: parseFloat(document.getElementById('filter-yield-min').value) || null,
            yieldMax: parseFloat(document.getElementById('filter-yield-max').value) || null,
            tempMin: parseFloat(document.getElementById('filter-temp-min').value) || null,
            tempMax: parseFloat(document.getElementById('filter-temp-max').value) || null,
            densityMin: parseFloat(document.getElementById('filter-density-min').value) || null,
            densityMax: parseFloat(document.getElementById('filter-density-max').value) || null,
            supplier: document.getElementById('filter-supplier').value,
            standard: document.getElementById('filter-standard').value
        };

        const results = this.filterMaterials(filters);
        this.showSearchResults(results, filters);
        this.closeAdvancedSearch();
    }

    // 过滤材料
    filterMaterials(filters) {
        const results = [];
        
        this.data.equipment.forEach(equipment => {
            if (filters.equipment && !equipment.name.includes(filters.equipment)) return;
            
            if (equipment.components) {
                equipment.components.forEach(component => {
                    if (filters.component && !component.name.includes(filters.component)) return;
                    
                    if (component.parts) {
                        component.parts.forEach(part => {
                            if (filters.part && !part.name.includes(filters.part)) return;
                            
                            if (part.materials) {
                                part.materials.forEach(material => {
                                    if (this.matchesMaterialFilters(material, filters)) {
                                        results.push({
                                            material,
                                            equipment: equipment.name,
                                            component: component.name,
                                            part: part.name,
                                            materialId: material.id,
                                            partId: part.id
                                        });
                                    }
                                });
                            }
                        });
                    }
                });
            }
        });
        
        return results;
    }

    // 检查材料是否匹配过滤条件
    matchesMaterialFilters(material, filters) {
        // 类别过滤
        if (filters.categories.length > 0 && !filters.categories.includes(material.category)) {
            return false;
        }

        // 抗拉强度过滤
        const tensile = material.mechanicalProperties.tensileStrength.value;
        if (filters.tensileMin !== null && tensile < filters.tensileMin) return false;
        if (filters.tensileMax !== null && tensile > filters.tensileMax) return false;

        // 屈服强度过滤
        const yield_strength = material.mechanicalProperties.yieldStrength.value;
        if (filters.yieldMin !== null && yield_strength < filters.yieldMin) return false;
        if (filters.yieldMax !== null && yield_strength > filters.yieldMax) return false;

        // 温度范围过滤
        if (material.temperatureRange) {
            if (filters.tempMin !== null && material.temperatureRange.max < filters.tempMin) return false;
            if (filters.tempMax !== null && material.temperatureRange.min > filters.tempMax) return false;
        }

        // 密度过滤
        const density = material.physicalProperties.density.value;
        if (filters.densityMin !== null && density < filters.densityMin) return false;
        if (filters.densityMax !== null && density > filters.densityMax) return false;

        // 供应商过滤
        if (filters.supplier) {
            const hasSupplier = material.suppliers.some(s => 
                s.name.includes(filters.supplier)
            );
            if (!hasSupplier) return false;
        }

        // 标准号过滤
        if (filters.standard && !material.standard.includes(filters.standard)) {
            return false;
        }

        return true;
    }

    // 显示搜索结果
    showSearchResults(results, filters) {
        const view = document.getElementById('search-results-view');
        
        // 隐藏其他视图
        document.getElementById('welcome-view').classList.add('hidden');
        document.getElementById('equipment-view').classList.add('hidden');
        document.getElementById('component-view').classList.add('hidden');
        document.getElementById('part-view').classList.add('hidden');
        document.getElementById('material-view').classList.add('hidden');
        
        view.classList.remove('hidden');

        if (results.length === 0) {
            view.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-search"></i>
                    <h3>未找到符合条件的材料</h3>
                    <p>请尝试调整筛选条件</p>
                </div>
            `;
            return;
        }

        const resultsHTML = results.map(result => `
            <div class="material-card" onclick="mkSystem.selectNodeById('${result.materialId}')">
                <div class="flex items-center justify-between mb-2">
                    <h4 class="text-base font-semibold text-gray-800">${result.material.name}</h4>
                    ${this.getRecommendationBadge(result.material.recommendation)}
                </div>
                <p class="text-sm text-gray-600 mb-2">${result.material.fullName}</p>
                <div class="flex items-center justify-between mb-3">
                    <span class="badge badge-gray">${result.material.category}</span>
                    <span class="text-xs text-gray-500">${result.material.standard}</span>
                </div>
                <div class="text-xs text-gray-500 mb-3 flex items-center">
                    <i class="fa-solid fa-location-dot mr-1"></i>
                    <span>${result.equipment} > ${result.component} > ${result.part}</span>
                </div>
                <button class="w-full bg-primary-light text-primary py-2 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors">
                    查看详情
                </button>
            </div>
        `).join('');

        view.innerHTML = `
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                <h2 class="text-2xl font-bold text-gray-800 mb-2">搜索结果</h2>
                <p class="text-gray-600">找到 <span class="font-semibold text-primary">${results.length}</span> 种符合条件的材料</p>
            </div>

            <div class="grid grid-cols-2 gap-4">
                ${resultsHTML}
            </div>
        `;
    }

    // 导出数据
    exportData() {
        if (!this.currentSelection) {
            this.showToast('请先选择要导出的内容');
            return;
        }

        // 模拟导出功能
        this.showToast(`正在导出 ${this.currentSelection.name} 的详细信息...`);
        
        setTimeout(() => {
            this.showToast('导出成功！');
        }, 1500);
    }

    // 显示Toast提示
    showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        
        toastMessage.textContent = message;
        toast.classList.remove('hidden');
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 300);
        }, 3000);
    }

    // 更新统计信息
    updateStatistics() {
        let equipmentCount = 0;
        let componentCount = 0;
        let partCount = 0;
        let materialCount = 0;

        this.data.equipment.forEach(equipment => {
            equipmentCount++;
            if (equipment.components) {
                componentCount += equipment.components.length;
                equipment.components.forEach(component => {
                    if (component.parts) {
                        partCount += component.parts.length;
                        component.parts.forEach(part => {
                            if (part.materials) {
                                materialCount += part.materials.length;
                            }
                        });
                    }
                });
            }
        });

        document.getElementById('stats-equipment').textContent = equipmentCount;
        document.getElementById('stats-components').textContent = componentCount;
        document.getElementById('stats-parts').textContent = partCount;
        document.getElementById('stats-materials').textContent = materialCount;
    }
}

// 初始化系统
let mkSystem;
document.addEventListener('DOMContentLoaded', () => {
    mkSystem = new MaterialKnowledgeSystem(materialKnowledgeData);
});

// ==========================================
// USER MENU DROPDOWN LOGIC
// ==========================================
function toggleUserMenu(event) {
    event.stopPropagation();
    const dropdown = document.getElementById('user-menu-dropdown');
    if (dropdown) {
        dropdown.classList.toggle('hidden');
    }
}

// Close user menu when clicking outside
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('user-menu-dropdown');
    if (!dropdown) return;
    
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

