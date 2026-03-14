// Simulated Data for Smart Report Module

const mockTemplates = [
    {
        id: 'tpl_001',
        name: '军工零部件选材报告',
        description: '针对高要求、高精度的军工零部件提供多维度材料筛选与综合评估报告。',
        keywords: ['零部件选材', '材料选型', '军工', '高强度'],
        status: 'published', // draft | published
        creator: 'admin',
        createTime: '2023-10-12 10:00',
        updateTime: '2023-10-15 14:30',
        chapterCount: 3,
        paramCount: 1,
        params: [
            { 
                id: 'param_1', 
                name: '零件名称', 
                type: 'text', 
                description: '请输入需要选材的零部件名称', 
                required: true, 
                defaultValue: '' 
            }
        ],
        outline: [
            // 支持三级标题结构，level: 1/2/3, parentId指向父章节
            { id: 'ch_1', title: '报告概述', order: 1, level: 1, parentId: null },
            { id: 'ch_2', title: '候选材料分析', order: 2, level: 1, parentId: null },
            { id: 'ch_2_1', title: '材料性能对比分析', order: 1, level: 2, parentId: 'ch_2' },
            { id: 'ch_3', title: '综合评估与推荐', order: 3, level: 1, parentId: null }
        ],
        modules: [
            { 
                id: 'mod_1', 
                chapterId: 'ch_1', 
                type: 'text', 
                title: '前言', 
                content: '<p>本报告针对 <span class="text-param-orange font-mono bg-orange-50 px-1 rounded">{{零件名称}}</span> 的选材需求，结合材料物性数据库，从力学性能、加工性能和成本等维度进行深入分析，旨在推荐最符合设计要求的基础材料。</p>' 
            },
            { 
                id: 'mod_2', 
                chapterId: 'ch_2', 
                type: 'ai_analysis', 
                title: '材料性能对比分析', 
                prompt: '根据 {{零件名称}} 的性能要求，从数据中筛选候选材料并对比各项性能指标，生成对比分析表和雷达图。', 
                data_source: '材料属性表',
                knowledge_base_enabled: false,
                knowledge_base_tables: [],
                output_types: ['text', 'chart'], 
                chart_type: '雷达图' 
            },
            { 
                id: 'mod_3', 
                chapterId: 'ch_3', 
                type: 'ai_summary', 
                title: '综合推荐结论', 
                source_modules: ['mod_2'],
                knowledge_base_enabled: false,
                knowledge_base_tables: [],
                prompt: '综合以上分析，推荐最适合的材料并说明理由，需包含推荐材料名称、推荐理由和风险提示。',
                output_length: { min: 200, max: 500 }
            }
        ]
    },
    {
        id: 'tpl_002',
        name: '轻量化结构件选材方案',
        description: '面向汽车、航空领域的轻量化设计，评估铝合金、镁合金及碳纤维等材料的替代方案。',
        keywords: ['轻量化', '结构件', '减重', '铝合金'],
        status: 'published',
        creator: 'admin',
        createTime: '2023-10-20 09:15',
        updateTime: '2023-10-21 11:00',
        chapterCount: 4,
        paramCount: 2,
        params: [
            { 
                id: 'param_1', 
                name: '应用场景', 
                type: 'select', 
                description: '选择应用领域', 
                required: true, 
                options: ['汽车底盘', '航空座椅', '消费电子外壳'],
                defaultValue: '汽车底盘'
            },
            { 
                id: 'param_2', 
                name: '目标减重比例', 
                type: 'text', 
                description: '预期减轻的重量百分比，如 20%', 
                required: false, 
                defaultValue: '15%' 
            }
        ],
        outline: [
            { id: 'ch_1', title: '背景与要求', order: 1, level: 1, parentId: null },
            { id: 'ch_2', title: '轻质材料对比', order: 2, level: 1, parentId: null },
            { id: 'ch_3', title: '性能分析', order: 3, level: 1, parentId: null },
            { id: 'ch_4', title: '实施建议', order: 4, level: 1, parentId: null }
        ],
        modules: [
            { 
                id: 'mod_1', 
                chapterId: 'ch_1', 
                type: 'text', 
                title: '减重目标说明', 
                content: '<p>本项目针对 <span class="text-param-orange font-mono bg-orange-50 px-1 rounded">{{应用场景}}</span> 进行轻量化设计，目标减重比例为 <span class="text-param-orange font-mono bg-orange-50 px-1 rounded">{{目标减重比例}}</span>。</p>' 
            },
            { 
                id: 'mod_2', 
                chapterId: 'ch_2', 
                type: 'ai_analysis', 
                title: '轻质材料候选清单', 
                prompt: '列举适合{{应用场景}}的轻质材料，包括密度、强度和成本数据', 
                data_source: '材料属性表', 
                output_types: ['text', 'chart'], 
                chart_type: '柱状图' 
            }
        ]
    },
    {
        id: 'tpl_003',
        name: '耐腐蚀材料评估报告',
        description: '针对化工、海洋工程等恶劣环境下的材料耐腐蚀性能评估与推荐。',
        keywords: ['耐腐蚀', '化工', '海洋工程', '防护'],
        status: 'draft',
        creator: '张工',
        createTime: '2023-11-01 14:20',
        updateTime: '2023-11-05 10:15',
        chapterCount: 3,
        paramCount: 3,
        params: [
            { 
                id: 'param_1', 
                name: '应用环境', 
                type: 'select', 
                description: '选择腐蚀环境类型', 
                required: true, 
                options: ['酸性环境', '碱性环境', '海水环境', '高温氧化'],
                defaultValue: '海水环境'
            },
            { 
                id: 'param_2', 
                name: '工作温度', 
                type: 'number', 
                description: '工作温度范围（℃）', 
                required: true, 
                defaultValue: '25' 
            },
            { 
                id: 'param_3', 
                name: '使用年限', 
                type: 'number', 
                description: '预期使用寿命（年）', 
                required: true, 
                defaultValue: '10' 
            }
        ],
        outline: [
            { id: 'ch_1', title: '环境分析', order: 1, level: 1, parentId: null },
            { id: 'ch_2', title: '材料筛选', order: 2, level: 1, parentId: null },
            { id: 'ch_3', title: '防护方案', order: 3, level: 1, parentId: null }
        ],
        modules: [
            { 
                id: 'mod_1', 
                chapterId: 'ch_1', 
                type: 'text', 
                title: '环境特性描述', 
                content: '<p>本报告针对<span class="text-param-orange font-mono bg-orange-50 px-1 rounded">{{应用环境}}</span>进行材料耐腐蚀性评估，工作温度为<span class="text-param-orange font-mono bg-orange-50 px-1 rounded">{{工作温度}}</span>℃，设计寿命<span class="text-param-orange font-mono bg-orange-50 px-1 rounded">{{使用年限}}</span>年。</p>' 
            },
            { 
                id: 'mod_2', 
                chapterId: 'ch_2', 
                type: 'ai_analysis', 
                title: '耐腐蚀材料对比', 
                prompt: '筛选适合{{应用环境}}的耐腐蚀材料，对比其耐腐蚀等级、成本和可加工性', 
                data_source: '材料属性表', 
                output_types: ['text', 'chart'], 
                chart_type: '数据表格' 
            },
            { 
                id: 'mod_3', 
                chapterId: 'ch_3', 
                type: 'ai_summary', 
                title: '推荐方案总结', 
                source_modules: ['mod_2'], 
                prompt: '基于以上分析，给出最优材料推荐及表面处理建议',
                output_length: { min: 150, max: 400 }
            }
        ]
    }
];

const mockHistoryReports = [
    {
        id: 'rep_001',
        name: '涡轮叶片 — 零部件选材报告',
        templateId: 'tpl_001',
        updateTime: '2023-10-25 16:45',
        params: { '零件名称': '涡轮叶片' }
    },
    {
        id: 'rep_002',
        name: '起落架支撑杆 — 零部件选材报告',
        templateId: 'tpl_001',
        updateTime: '2023-10-24 09:20',
        params: { '零件名称': '起落架支撑杆' }
    },
    {
        id: 'rep_003',
        name: '汽车底盘 — 轻量化结构件选材方案',
        templateId: 'tpl_002',
        updateTime: '2023-10-22 14:30',
        params: { '应用场景': '汽车底盘', '目标减重比例': '20%' }
    },
    {
        id: 'rep_004',
        name: '燃烧室壳体 — 零部件选材报告',
        templateId: 'tpl_001',
        updateTime: '2023-10-20 11:15',
        params: { '零件名称': '燃烧室壳体' }
    }
];

let currentRole = 'admin'; // 'admin' | 'user'
