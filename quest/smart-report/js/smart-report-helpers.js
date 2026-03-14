// Helper Functions for Smart Report
// 用于处理三级标题树形结构的辅助函数

// 生成章节编号（如：1, 1.1, 1.2, 1.2.1） - 已废弃，仅用于向后兼容
function generateChapterNumber(chapter, allOutline) {
    // 不再自动生成编号，直接返回空字符串
    return '';
}

// 获取章节的完整显示名称 - 不再自动添加编号
function getChapterFullTitle(chapter, allOutline) {
    return chapter.title;
}

// 构建树形结构用于渲染
function buildChapterTree(outline) {
    const tree = [];
    const level1Chapters = outline.filter(c => c.level === 1).sort((a, b) => a.order - b.order);
    
    level1Chapters.forEach(ch1 => {
        const node1 = { chapter: ch1, children: [] };
        const level2Chapters = outline.filter(c => c.level === 2 && c.parentId === ch1.id).sort((a, b) => a.order - b.order);
        
        level2Chapters.forEach(ch2 => {
            const node2 = { chapter: ch2, children: [] };
            const level3Chapters = outline.filter(c => c.level === 3 && c.parentId === ch2.id).sort((a, b) => a.order - b.order);
            
            level3Chapters.forEach(ch3 => {
                node2.children.push({ chapter: ch3, children: [] });
            });
            
            node1.children.push(node2);
        });
        
        tree.push(node1);
    });
    
    return tree;
}

// 更新所有章节的order值
function updateChapterOrders(outline) {
    // 一级标题
    const level1 = outline.filter(c => c.level === 1);
    level1.forEach((ch, idx) => {
        ch.order = idx + 1;
        
        // 二级标题
        const level2 = outline.filter(c => c.level === 2 && c.parentId === ch.id);
        level2.forEach((ch2, idx2) => {
            ch2.order = idx2 + 1;
            
            // 三级标题
            const level3 = outline.filter(c => c.level === 3 && c.parentId === ch2.id);
            level3.forEach((ch3, idx3) => {
                ch3.order = idx3 + 1;
            });
        });
    });
}

// 检查是否可以移动章节（确保不会破坏树形结构）
function canMoveChapter(chapter, direction, outline) {
    const siblings = outline.filter(c => 
        c.level === chapter.level && 
        c.parentId === chapter.parentId
    ).sort((a, b) => a.order - b.order);
    
    const currentIndex = siblings.findIndex(c => c.id === chapter.id);
    
    if (direction === 'up') {
        return currentIndex > 0;
    } else if (direction === 'down') {
        return currentIndex < siblings.length - 1;
    }
    
    return false;
}

// 获取章节的所有子孙节点（用于删除时一并删除）
function getChapterDescendants(chapterId, outline) {
    const descendants = [];
    const directChildren = outline.filter(c => c.parentId === chapterId);
    
    directChildren.forEach(child => {
        descendants.push(child);
        const grandChildren = getChapterDescendants(child.id, outline);
        descendants.push(...grandChildren);
    });
    
    return descendants;
}

// AI模块思考过程模拟数据
function generateMockThinkingProcess(moduleType, prompt) {
    const timestamp = () => new Date().toLocaleTimeString('zh-CN');
    
    if (moduleType === 'ai_analysis') {
        return [
            { time: timestamp(), type: 'info', message: '开始分析任务...' },
            { time: timestamp(), type: 'data', message: '正在从数据源检索相关数据...' },
            { time: timestamp(), type: 'success', message: '成功检索到 45 条相关材料记录' },
            { time: timestamp(), type: 'processing', message: '根据用户要求筛选候选材料...' },
            { time: timestamp(), type: 'info', message: '应用过滤条件：抗拉强度 > 900 MPa' },
            { time: timestamp(), type: 'success', message: '筛选出 3 种候选材料：钛合金TC4、超高强度钢300M、钛铝合金' },
            { time: timestamp(), type: 'processing', message: '生成性能对比数据...' },
            { time: timestamp(), type: 'chart', message: '绘制雷达图展示多维度对比...' },
            { time: timestamp(), type: 'success', message: '分析完成！生成了文本说明和对比图表' }
        ];
    } else if (moduleType === 'ai_summary') {
        return [
            { time: timestamp(), type: 'info', message: '开始总结任务...' },
            { time: timestamp(), type: 'data', message: '读取前序AI分析模块的结果...' },
            { time: timestamp(), type: 'success', message: '成功获取 2 个分析模块的输出' },
            { time: timestamp(), type: 'processing', message: '理解总结要求：推荐材料并说明理由' },
            { time: timestamp(), type: 'processing', message: '综合考虑性能指标、成本、加工难度等因素...' },
            { time: timestamp(), type: 'info', message: '识别出关键决策因素：极端应力承载需求' },
            { time: timestamp(), type: 'processing', message: '生成推荐结论和风险提示...' },
            { time: timestamp(), type: 'success', message: '总结完成！输出字数：456字（符合要求）' }
        ];
    }
    
    return [
        { time: timestamp(), type: 'info', message: '任务开始执行...' },
        { time: timestamp(), type: 'success', message: '任务完成' }
    ];
}

// 生成AI分析的示例数据
function generateAIDemoAnalysisContent(module, paramValues) {
    const chartTypes = {
        '雷达图': 'radar',
        '柱状图': 'bar',
        '折线图': 'line',
        '数据表格': 'table',
        '自动推荐': 'radar' // 默认使用雷达图
    };
    
    const materials = ['钛合金TC4', '超高强度钢 300M', '钛铝合金'];
    
    let html = '<div class="mb-4">';
    html += '<p class="text-gray-700 leading-relaxed mb-3">基于系统数据检索和AI智能分析，针对您的需求进行了全面的材料筛选和对比评估。以下为详细分析结果：</p>';
    html += '<p class="text-gray-700 leading-relaxed mb-3">经过初步筛选，我们从材料数据库的 <strong>180+ 种工程材料</strong> 中，识别出 <strong>3 种高度匹配</strong>的候选材料：</p>';
    html += '<ul class="list-disc pl-6 space-y-1 text-gray-700 mb-4">';
    materials.forEach(mat => {
        html += `<li><strong>${mat}</strong></li>`;
    });
    html += '</ul>';
    html += '</div>';
    
    // 如果需要图表
    if (module.output_types?.includes('chart')) {
        const chartType = chartTypes[module.chart_type] || 'radar';
        
        if (chartType === 'table') {
            // 生成数据表格
            html += `
                <div class="overflow-x-auto mb-4">
                    <table class="min-w-full border border-gray-200 text-sm">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">材料名称</th>
                                <th class="border border-gray-200 px-4 py-2 text-right font-medium text-gray-700">抗拉强度 (MPa)</th>
                                <th class="border border-gray-200 px-4 py-2 text-right font-medium text-gray-700">屈服强度 (MPa)</th>
                                <th class="border border-gray-200 px-4 py-2 text-right font-medium text-gray-700">延伸率 (%)</th>
                                <th class="border border-gray-200 px-4 py-2 text-right font-medium text-gray-700">密度 (g/cm³)</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white">
                            <tr class="hover:bg-gray-50">
                                <td class="border border-gray-200 px-4 py-2 font-medium">钛合金TC4</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">950</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">880</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">14</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">4.5</td>
                            </tr>
                            <tr class="hover:bg-gray-50">
                                <td class="border border-gray-200 px-4 py-2 font-medium">超高强度钢 300M</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">1950</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">1650</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">9</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">7.9</td>
                            </tr>
                            <tr class="hover:bg-gray-50">
                                <td class="border border-gray-200 px-4 py-2 font-medium">钛铝合金</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">1100</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">950</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">8</td>
                                <td class="border border-gray-200 px-4 py-2 text-right">3.9</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            html += `<div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 relative chart-container">`;
            html += `<div class="demo-chart-${chartType}" style="width:100%;height:350px;"></div>`;
            html += '</div>';
        }
    }
    
    html += '<p class="text-sm text-gray-500 italic mt-3"><i class="fa-solid fa-info-circle mr-1"></i>以上为AI分析的示例数据展示，实际生成时将基于真实数据源</p>';
    
    return html;
}

// 生成AI总结的示例数据
function generateAIDemoSummaryContent(module, paramValues) {
    let html = '<div class="bg-purple-50/50 border border-purple-100 rounded-lg p-5">';
    html += '<p class="text-gray-800 leading-relaxed mb-3">综合上述材料性能对比分析，给出以下推荐结论：</p>';
    html += '<ul class="list-disc pl-5 space-y-2 text-gray-700">';
    html += '<li><strong>首选推荐：超高强度钢 300M。</strong> 理由：在需要承受极端应力和高载荷的核心部件中，300M 钢提供了无可替代的屈服强度和抗拉极限，能最大程度保证结构安全性。</li>';
    html += '<li><strong>备选推荐：钛合金 TC4。</strong> 理由：若设计对整体重量有严格限制（如需减重 20% 以上），可考虑在非核心承力区采用 TC4，其优异的比强度能较好平衡重量与强度需求。</li>';
    html += '<li><strong>风险提示：</strong> 300M 钢的耐腐蚀性相对较弱，建议在后期加工中增加表面防腐涂层处理工艺。</li>';
    html += '</ul>';
    html += '</div>';
    html += '<p class="text-sm text-gray-500 italic mt-3">以上为AI总结的示例数据展示，实际生成时将基于前序分析模块的真实结果</p>';
    
    return html;
}
