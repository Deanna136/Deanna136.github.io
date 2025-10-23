// ===================================
// 文献检索页面专用脚本
// ===================================

let allLiteratures = [];
let filteredLiteratures = [];

// 页面加载完成
document.addEventListener('DOMContentLoaded', async function() {
    await loadData();
    setupEventListeners();
    performSearch(); // 初始加载所有文献
});

// 加载文献数据
async function loadData() {
    try {
        const response = await fetch('../data/literature.json');
        const data = await response.json();
        allLiteratures = data.literatures;
        console.log('已加载', allLiteratures.length, '条文献');
    } catch (error) {
        console.error('加载数据失败:', error);
        allLiteratures = [];
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 搜索按钮
    const searchBtn = document.querySelector('.search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    // 搜索框回车
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // 筛选器变化
    const filters = document.querySelectorAll('select');
    filters.forEach(filter => {
        filter.addEventListener('change', performSearch);
    });
}

// 执行搜索
function performSearch() {
    // 获取搜索条件
    const query = document.getElementById('searchInput')?.value || '';
    const ethnic = document.getElementById('ethnicFilter')?.value || '';
    const type = document.getElementById('typeFilter')?.value || '';
    const theme = document.getElementById('themeFilter')?.value || '';
    const year = document.getElementById('yearFilter')?.value || '';
    
    // 过滤文献
    filteredLiteratures = allLiteratures.filter(lit => {
        // 关键词搜索
        if (query) {
            const searchTerm = query.toLowerCase();
            const matchTitle = lit.title.toLowerCase().includes(searchTerm);
            const matchAuthor = lit.author && lit.author.toLowerCase().includes(searchTerm);
            const matchAbstract = lit.abstract && lit.abstract.toLowerCase().includes(searchTerm);
            
            if (!matchTitle && !matchAuthor && !matchAbstract) {
                return false;
            }
        }
        
        // 民族筛选
        if (ethnic) {
            const ethnicMap = {
                '藏族': 'tibetan',
                '羌族': 'qiang',
                '彝族': 'yi'
            };
            if (!lit.ethnic || !lit.ethnic.includes(ethnic)) {
                return false;
            }
        }
        
        // 类型筛选
        if (type) {
            const typeMap = {
                '书籍': 'book',
                '期刊论文': 'journal',
                '硕士论文': 'thesis'
            };
            if (lit.type !== typeMap[type]) {
                return false;
            }
        }
        
        // 主题筛选
        if (theme) {
            if (!lit.theme || !lit.theme.some(t => t.includes(theme))) {
                return false;
            }
        }
        
        // 年份筛选
        if (year && year !== '') {
            const yearRange = getYearRange(year);
            if (lit.publishYear < yearRange[0] || lit.publishYear > yearRange[1]) {
                return false;
            }
        }
        
        return true;
    });
    
    // 更新结果数量
    updateResultCount(filteredLiteratures.length);
    
    // 渲染结果
    renderResults(filteredLiteratures);
}

// 获取年份范围
function getYearRange(yearFilter) {
    switch(yearFilter) {
        case '2020-2025': return [2020, 2025];
        case '2010-2019': return [2010, 2019];
        case '2000-2009': return [2000, 2009];
        case '1990-1999': return [1990, 1999];
        case '1990以前': return [1900, 1989];
        default: return [1900, 2025];
    }
}

// 更新结果数量
function updateResultCount(count) {
    const countElement = document.getElementById('resultCount');
    if (countElement) {
        countElement.textContent = count;
    }
}

// 渲染搜索结果
function renderResults(literatures) {
    const container = document.querySelector('.results-section');
    if (!container) return;
    
    // 查找结果容器
    let resultsContainer = container.querySelector('.results-list');
    if (!resultsContainer) {
        // 如果没有专门的结果容器，在header后插入
        const header = container.querySelector('.results-header');
        resultsContainer = document.createElement('div');
        resultsContainer.className = 'results-list';
        if (header) {
            header.after(resultsContainer);
        }
    }
    
    if (literatures.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-results">
                <p style="text-align: center; color: var(--text-light); padding: 3rem;">
                    😔 未找到匹配的文献，请尝试调整搜索条件
                </p>
            </div>
        `;
        return;
    }
    
    resultsContainer.innerHTML = literatures.map(lit => createLiteratureCard(lit)).join('');
}

// 创建文献卡片HTML
function createLiteratureCard(lit) {
    const typeLabels = {
        'book': '书籍',
        'journal': '期刊论文',
        'thesis': '硕士论文'
    };
    
    return `
        <div class="literature-card" onclick="viewDetail(${lit.id})">
            <div class="card-title">${lit.title}</div>
            <div class="card-meta">
                <div class="meta-item">📝 作者：${lit.author}</div>
                ${lit.publisher ? `<div class="meta-item">🏢 出版社：${lit.publisher}</div>` : ''}
                ${lit.journalName ? `<div class="meta-item">📰 期刊：${lit.journalName}</div>` : ''}
                ${lit.university ? `<div class="meta-item">🎓 学校：${lit.university}</div>` : ''}
                <div class="meta-item">📅 年份：${lit.publishYear}年</div>
            </div>
            <div class="card-abstract">
                ${lit.abstract.substring(0, 200)}${lit.abstract.length > 200 ? '...' : ''}
            </div>
            <div class="card-tags">
                ${lit.ethnic ? lit.ethnic.map(e => `<span class="tag ethnic">${e}</span>`).join('') : ''}
                <span class="tag type">${typeLabels[lit.type] || lit.type}</span>
                ${lit.researchValue.theory ? '<span class="tag">理论支撑</span>' : ''}
                ${lit.researchValue.history ? '<span class="tag">史料支撑</span>' : ''}
                ${lit.researchValue.method ? '<span class="tag">方法参考</span>' : ''}
            </div>
            <div class="card-actions">
                <button class="btn btn-detail" onclick="event.stopPropagation(); viewDetail(${lit.id})">查看详情</button>
                <button class="btn btn-download" onclick="event.stopPropagation(); downloadLiterature(${lit.id})">下载文献</button>
            </div>
        </div>
    `;
}

// 查看文献详情
function viewDetail(id) {
    window.location.href = `literature-detail.html?id=${id}`;
}

// 下载文献
function downloadLiterature(id) {
    const lit = allLiteratures.find(l => l.id === id);
    if (lit && lit.file) {
        alert(`正在下载：${lit.title}\n\n文件路径：${lit.file.path}\n文件大小：${lit.file.size}\n\n注意：实际下载需要配置服务器。`);
        // 实际下载逻辑
        // window.location.href = lit.file.path;
    } else {
        alert('文件不存在或未上传');
    }
}

// 导出到全局
window.performSearch = performSearch;
window.viewDetail = viewDetail;
window.downloadLiterature = downloadLiterature;