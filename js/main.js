// ===================================
// 主JavaScript文件
// ===================================

// 文献数据（从JSON文件加载）
let literaturesData = [];

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 加载文献数据
    loadLiteratureData();
    
    // 初始化首页动画（如果在首页）
    if (document.querySelector('.stat-number')) {
        initCounterAnimation();
    }
    
    // 平滑滚动
    initSmoothScroll();
});

// ===================================
// 加载文献数据
// ===================================
async function loadLiteratureData() {
    try {
        const response = await fetch('/data/literature.json');
        const data = await response.json();
        literaturesData = data.literatures;
        console.log('文献数据加载成功:', literaturesData.length, '条');
    } catch (error) {
        console.error('加载文献数据失败:', error);
        // 使用模拟数据
        literaturesData = getMockData();
    }
}

// ===================================
// 数字递增动画
// ===================================
function initCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number');
    
    const animateCounter = (counter) => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000; // 2秒
        const increment = target / (duration / 16); // 60fps
        let current = 0;
        
        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };
        
        updateCounter();
    };
    
    // 创建Intersection Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    });
    
    counters.forEach(counter => observer.observe(counter));
}

// ===================================
// 平滑滚动
// ===================================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===================================
// 搜索功能
// ===================================
function performSearch(query, filters = {}) {
    if (!literaturesData || literaturesData.length === 0) {
        console.error('文献数据未加载');
        return [];
    }
    
    let results = literaturesData;
    
    // 关键词搜索
    if (query && query.trim()) {
        const searchTerm = query.toLowerCase();
        results = results.filter(lit => {
            return (
                lit.title.toLowerCase().includes(searchTerm) ||
                (lit.author && lit.author.toLowerCase().includes(searchTerm)) ||
                (lit.abstract && lit.abstract.toLowerCase().includes(searchTerm))
            );
        });
    }
    
    // 民族筛选
    if (filters.ethnic && filters.ethnic !== '') {
        results = results.filter(lit => 
            lit.ethnic && lit.ethnic.includes(filters.ethnic)
        );
    }
    
    // 类型筛选
    if (filters.type && filters.type !== '') {
        results = results.filter(lit => lit.type === filters.type);
    }
    
    // 主题筛选
    if (filters.theme && filters.theme !== '') {
        results = results.filter(lit => 
            lit.theme && lit.theme.includes(filters.theme)
        );
    }
    
    // 年份筛选
    if (filters.year && filters.year !== '') {
        const [start, end] = getYearRange(filters.year);
        results = results.filter(lit => {
            const year = lit.publishYear;
            return year >= start && year <= end;
        });
    }
    
    return results;
}

// 年份范围解析
function getYearRange(yearFilter) {
    const currentYear = new Date().getFullYear();
    switch(yearFilter) {
        case '2020-2025': return [2020, 2025];
        case '2010-2019': return [2010, 2019];
        case '2000-2009': return [2000, 2009];
        case '1990-1999': return [1990, 1999];
        case '1990以前': return [1900, 1989];
        default: return [1900, currentYear];
    }
}

// ===================================
// 渲染文献列表
// ===================================
function renderLiteratureList(literatures, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (literatures.length === 0) {
        container.innerHTML = '<p class="no-results">未找到匹配的文献</p>';
        return;
    }
    
    container.innerHTML = literatures.map(lit => `
        <div class="literature-card" onclick="viewDetail(${lit.id})">
            <div class="card-title">${lit.title}</div>
            <div class="card-meta">
                <span>📝 ${lit.author}</span>
                ${lit.publisher ? `<span>🏢 ${lit.publisher}</span>` : ''}
                ${lit.journalName ? `<span>📰 ${lit.journalName}</span>` : ''}
                ${lit.university ? `<span>🎓 ${lit.university}</span>` : ''}
                <span>📅 ${lit.publishYear}年</span>
            </div>
            <div class="card-abstract">${lit.abstract.substring(0, 150)}...</div>
            <div class="card-tags">
                ${lit.ethnic ? lit.ethnic.map(e => `<span class="tag">${e}</span>`).join('') : ''}
                <span class="tag">${getTypeLabel(lit.type)}</span>
                ${lit.researchValue.theory ? '<span class="tag">理论支撑</span>' : ''}
                ${lit.researchValue.history ? '<span class="tag">史料支撑</span>' : ''}
                ${lit.researchValue.method ? '<span class="tag">方法参考</span>' : ''}
            </div>
        </div>
    `).join('');
}

// 类型标签转换
function getTypeLabel(type) {
    const labels = {
        'book': '书籍',
        'journal': '期刊论文',
        'thesis': '硕士论文'
    };
    return labels[type] || type;
}

// ===================================
// 查看文献详情
// ===================================
function viewDetail(id) {
    window.location.href = `/pages/literature-detail.html?id=${id}`;
}

// ===================================
// 下载功能
// ===================================
function downloadFile(filename) {
    alert(`正在下载：${filename}\n\n注意：实际下载需要配置服务器文件路径`);
    // 实际实现需要后端支持
    // window.location.href = `/assets/documents/${filename}`;
}

// 批量下载
function batchDownload(fileIds) {
    if (fileIds.length === 0) {
        alert('请先选择要下载的文献');
        return;
    }
    alert(`准备下载 ${fileIds.length} 个文献...`);
    // 实际实现需要压缩打包
}

// ===================================
// 引用格式复制
// ===================================
function copyCitation(citationText) {
    navigator.clipboard.writeText(citationText).then(() => {
        showToast('引用格式已复制到剪贴板');
    }).catch(err => {
        console.error('复制失败:', err);
    });
}

// 批量导出引用
function exportReferences(literatureIds) {
    const citations = literatureIds.map(id => {
        const lit = literaturesData.find(l => l.id === id);
        return lit ? lit.citation.gbT7714 : '';
    }).filter(c => c).join('\n\n');
    
    // 创建并下载文本文件
    const blob = new Blob([citations], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'references.txt';
    a.click();
    URL.revokeObjectURL(url);
}

// ===================================
// 提示消息
// ===================================
function showToast(message, duration = 2000) {
    // 创建toast元素
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ===================================
// 获取URL参数
// ===================================
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// ===================================
// 格式化日期
// ===================================
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// ===================================
// 模拟数据（开发用）
// ===================================
function getMockData() {
    return [
        {
            id: 1,
            title: "藏族文学史",
            author: "中央民族学院藏族文学史编写组",
            type: "book",
            ethnic: ["藏族"],
            publishYear: 1985,
            abstract: "系统梳理藏族文学发展历程..."
        }
        // ... 更多模拟数据
    ];
}

// ===================================
// 导出功能供其他脚本使用
// ===================================
window.literatureApp = {
    search: performSearch,
    renderList: renderLiteratureList,
    viewDetail: viewDetail,
    download: downloadFile,
    copyCitation: copyCitation,
    showToast: showToast
};