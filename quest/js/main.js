// Initialize ECharts Radar Chart
document.addEventListener('DOMContentLoaded', () => {
    initRadarChart();
});

function initRadarChart() {
    const chartDom = document.getElementById('radar-chart');
    if (!chartDom) return;

    const myChart = echarts.init(chartDom);
    
    // Resize chart on window resize
    window.addEventListener('resize', () => {
        myChart.resize();
    });

    const option = {
        color: ['#4361ee', '#2ecc71'], // Primary Blue, Green
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#e5e7eb',
            textStyle: {
                color: '#374151'
            },
            padding: 10,
        },
        legend: {
            data: ['钛合金TC4', '超高强度钢 300M'],
            top: '5%',
            textStyle: {
                color: '#4b5563',
                fontSize: 12
            },
            itemWidth: 10,
            itemHeight: 10,
            icon: 'circle'
        },
        radar: {
            // shape: 'circle', // Can be circle or polygon
            indicator: [
                { name: '抗拉强度 (MPa)\n[Tensile Strength]', max: 2200, color: '#6b7280' },
                { name: '屈服强度 (MPa)\n[Yield Strength]', max: 2000, color: '#6b7280' },
                { name: '延伸率 (%)\n[Elongation]', max: 20, color: '#6b7280' },
                { name: '耐腐蚀等级\n[Corrosion Res.]', max: 10, color: '#6b7280' },
                { name: '比强度 (归一化)\n[Specific Strength]', max: 100, color: '#6b7280' },
                { name: '密度 (归一化优越度)\n[Density Score]', max: 100, color: '#6b7280' },
                { name: '熔点 (°C)\n[Melting Point]', max: 2000, color: '#6b7280' }
            ],
            center: ['50%', '55%'],
            radius: '65%',
            splitNumber: 4,
            axisName: {
                color: '#6b7280',
                fontSize: 11,
                lineHeight: 14,
                padding: [3, 5]
            },
            splitLine: {
                lineStyle: {
                    color: ['rgba(229, 231, 235, 0.5)']
                }
            },
            splitArea: {
                areaStyle: {
                    color: ['rgba(250,250,250,0.3)', 'rgba(200,200,200,0.1)']
                }
            },
            axisLine: {
                lineStyle: {
                    color: 'rgba(209, 213, 219, 0.8)'
                }
            }
        },
        series: [
            {
                name: '材料性能指标对比',
                type: 'radar',
                symbol: 'circle',
                symbolSize: 6,
                data: [
                    {
                        value: [950, 880, 14, 9.5, 90, 85, 1660], // TC4 Data (Approximated/Normalized)
                        name: '钛合金TC4',
                        itemStyle: {
                            color: '#4361ee'
                        },
                        areaStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: 'rgba(67, 97, 238, 0.4)' },
                                { offset: 1, color: 'rgba(67, 97, 238, 0.1)' }
                            ])
                        },
                        lineStyle: {
                            width: 2
                        }
                    },
                    {
                        value: [1950, 1650, 9, 4.0, 65, 30, 1450], // 300M Data (Approximated/Normalized)
                        name: '超高强度钢 300M',
                        itemStyle: {
                            color: '#2ecc71'
                        },
                        areaStyle: {
                             color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: 'rgba(46, 204, 113, 0.4)' },
                                { offset: 1, color: 'rgba(46, 204, 113, 0.1)' }
                            ])
                        },
                        lineStyle: {
                            width: 2,
                            type: 'dashed'
                        }
                    }
                ]
            }
        ]
    };

    myChart.setOption(option);
}

// Thinking Process Toggle
function toggleThinking() {
    const content = document.getElementById('thinking-content');
    const icon = document.getElementById('thinking-icon');
    
    if (content.classList.contains('hidden')) {
        content.classList.remove('hidden');
        icon.style.transform = 'rotate(180deg)';
    } else {
        content.classList.add('hidden');
        icon.style.transform = 'rotate(0deg)';
    }
}

// Knowledge Base Toggle Button Logic
function toggleKB() {
    const btn = document.getElementById('kb-toggle-btn');
    if (!btn) return;
    
    // Check if it's currently selected (using 'bg-blue-50' as indicator)
    if (btn.classList.contains('bg-blue-50')) {
        // Deselect
        btn.classList.remove('bg-blue-50', 'border-blue-200', 'text-primary', 'hover:bg-blue-100');
        btn.classList.add('bg-gray-50', 'border-gray-200', 'text-gray-600', 'hover:bg-gray-100');
    } else {
        // Select
        btn.classList.remove('bg-gray-50', 'border-gray-200', 'text-gray-600', 'hover:bg-gray-100');
        btn.classList.add('bg-blue-50', 'border-blue-200', 'text-primary', 'hover:bg-blue-100');
    }
}

// File Modal Logic
const modal = document.getElementById('file-modal');
const modalContentBox = document.getElementById('modal-content');
const pdfContent = document.getElementById('pdf-content');
const wordContent = document.getElementById('word-content');
const modalTitle = document.getElementById('modal-title');
const modalIcon = document.getElementById('modal-icon');

function openFileModal(type) {
    if (!modal) return;
    
    // Reset contents
    pdfContent.classList.add('hidden');
    wordContent.classList.add('hidden');
    
    // Set up modal based on file type
    if (type === 'pdf') {
        modalTitle.innerText = "钛合金TC4材料的应用研究.pdf";
        modalIcon.innerHTML = '<i class="fa-solid fa-file-pdf text-red-500 text-2xl"></i>';
        modalIcon.className = "w-10 h-10 rounded-lg flex items-center justify-center text-xl shadow-sm bg-red-50";
        pdfContent.classList.remove('hidden');
    } else if (type === 'word') {
        modalTitle.innerText = "超高强度钢300M应用研究报告.docx";
        modalIcon.innerHTML = '<i class="fa-solid fa-file-word text-blue-500 text-2xl"></i>';
        modalIcon.className = "w-10 h-10 rounded-lg flex items-center justify-center text-xl shadow-sm bg-blue-50";
        wordContent.classList.remove('hidden');
    }

    // Show modal with animation
    modal.classList.remove('hidden');
    // small delay to allow display:block to apply before opacity transition
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modalContentBox.classList.remove('scale-95');
    }, 10);
}

function closeFileModal() {
    if (!modal) return;
    
    // Animate out
    modal.classList.add('opacity-0');
    modalContentBox.classList.add('scale-95');
    
    // Hide after animation completes
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Close modal when clicking outside the content
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeFileModal();
    }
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
    // Create a simple toast notification
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 bg-gray-800 text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2 animate-slide-in';
    toast.innerHTML = '<i class="fa-solid fa-circle-info text-blue-400"></i><span>正在退出登录...</span>';
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.innerHTML = '<i class="fa-solid fa-circle-check text-green-400"></i><span>已成功退出登录</span>';
        setTimeout(() => {
            toast.remove();
            // Here you can add actual logout logic, like clearing session/tokens
            // For now, just reload the page
            window.location.reload();
        }, 1000);
    }, 500);
}