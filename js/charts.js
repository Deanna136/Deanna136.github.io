// ===================================
// 图表可视化脚本
// ===================================

// 等待数据加载后初始化图表
document.addEventListener('DOMContentLoaded', function() {
    // 延迟执行，确保数据已加载
    setTimeout(initCharts, 500);
});

async function initCharts() {
    try {
        // 加载数据
        const response = await fetch('/data/literature.json');
        const data = await response.json();
        
        // 创建各类图表
        createTypeChart(data.statistics);
        createEthnicChart(data.statistics);
        createThemeChart(data.statistics);
    } catch (error) {
        console.error('图表初始化失败:', error);
        // 使用模拟数据
        const mockStats = {
            byType: { book: 32, journal: 25, thesis: 11 },
            byEthnic: { tibetan: 28, qiang: 18, yi: 22 },
            byTheme: {
                literaryAnthropologyTheory: 18,
                disasterAnthropology: 14,
                minorityDisasterLiterature: 36
            }
        };
        createTypeChart(mockStats);
        createEthnicChart(mockStats);
        createThemeChart(mockStats);
    }
}

// 文献类型分布图表
function createTypeChart(stats) {
    const ctx = document.getElementById('typeChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['书籍专著', '期刊论文', '学位论文'],
            datasets: [{
                data: [
                    stats.byType.book,
                    stats.byType.journal,
                    stats.byType.thesis
                ],
                backgroundColor: [
                    'rgba(46, 125, 50, 0.8)',
                    'rgba(67, 160, 71, 0.8)',
                    'rgba(102, 187, 106, 0.8)'
                ],
                borderColor: [
                    'rgba(46, 125, 50, 1)',
                    'rgba(67, 160, 71, 1)',
                    'rgba(102, 187, 106, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12,
                            family: "'Microsoft YaHei', sans-serif"
                        }
                    }
                },
                title: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value}篇 (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// 民族文献分布图表
function createEthnicChart(stats) {
    const ctx = document.getElementById('ethnicChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['藏族', '羌族', '彝族'],
            datasets: [{
                label: '文献数量',
                data: [
                    stats.byEthnic.tibetan,
                    stats.byEthnic.qiang,
                    stats.byEthnic.yi
                ],
                backgroundColor: [
                    'rgba(46, 125, 50, 0.7)',
                    'rgba(67, 160, 71, 0.7)',
                    'rgba(102, 187, 106, 0.7)'
                ],
                borderColor: [
                    'rgba(46, 125, 50, 1)',
                    'rgba(67, 160, 71, 1)',
                    'rgba(102, 187, 106, 1)'
                ],
                borderWidth: 2,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 5,
                        font: {
                            family: "'Microsoft YaHei', sans-serif"
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        font: {
                            size: 12,
                            family: "'Microsoft YaHei', sans-serif"
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `文献数量: ${context.parsed.y}篇`;
                        }
                    }
                }
            }
        }
    });
}

// 研究主题分布图表
function createThemeChart(stats) {
    const ctx = document.getElementById('themeChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: [
                '文学人类学理论',
                '灾害人类学研究',
                '少数民族灾害文学'
            ],
            datasets: [{
                data: [
                    stats.byTheme.literaryAnthropologyTheory,
                    stats.byTheme.disasterAnthropology,
                    stats.byTheme.minorityDisasterLiterature
                ],
                backgroundColor: [
                    'rgba(46, 125, 50, 0.8)',
                    'rgba(67, 160, 71, 0.8)',
                    'rgba(129, 199, 132, 0.8)'
                ],
                borderColor: [
                    'rgba(46, 125, 50, 1)',
                    'rgba(67, 160, 71, 1)',
                    'rgba(129, 199, 132, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 11,
                            family: "'Microsoft YaHei', sans-serif"
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value}篇 (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}