// ===================================
// 下载中心页面专用脚本
// ===================================

let allLiteratures = [];
let selectedLiteratures = new Set();

document.addEventListener('DOMContentLoaded', async function() {
    await loadDownloadData();
    setupDownloadEventListeners();
    renderDownloadList();
});

// 加载数据
async function loadDownloadData() {
    try {
        const response = await fetch('../data/literature.json');
        const data = await response.json();
        allLiteratures = data.literatures;
        console.log('下载中心已加载', allLiteratures.length, '条文献');
    } catch (error) {
        console.error('加载数据失败:', error);
    }
}

// 设置事件监听器
function setupDownloadEventListeners() {
    // 筛选器变化
    const filters = document.querySelectorAll('select');
    filters.forEach(filter => {
        filter.addEventListener('change', applyFilters);
    });
}

// 应用筛选器
function applyFilters() {
    const typeFilter = document.getElementById('typeFilter')?.value || '';
    const ethnicFilter = document.getElementById('ethnicFilter')?.value || '';
    const formatFilter = document.getElementById('formatFilter')?.value || '';
    const sizeFilter = document.getElementById('sizeFilter')?.value || '';
    
    let filtered = allLiteratures;
    
    // 类型筛选
    if (typeFilter) {
        const typeMap = { 'book': 'book', 'journal': 'journal', 'thesis': 'thesis' };
        filtered = filtered.filter(lit => lit.type === typeMap[typeFilter]);
    }
    
    // 民族筛选
    if (ethnicFilter) {
        const ethnicMap = { 'tibetan': '藏族', 'qiang': '羌族', 'yi': '彝族' };
        filtered = filtered.filter(lit => 
            lit.ethnic && lit.ethnic.includes(ethnicMap[ethnicFilter])
        );
    }
    
    // 格式筛选
    if (formatFilter && formatFilter !== 'all') {
        filtered = filtered.filter(lit => 
            lit.file && lit.file.format.toLowerCase() === formatFilter.toLowerCase()
        );
    }
    
    // 大小筛选
    if (sizeFilter) {
        filtered = filtered.filter(lit => {
            if (!lit.file || !lit.file.size) return false;
            const sizeMB = parseFloat(lit.file.size);
            
            switch(sizeFilter) {
                case 'small': return sizeMB < 5;
                case 'medium': return sizeMB >= 5 && sizeMB <= 20;
                case 'large': return sizeMB > 20;
                default: return true;
            }
        });
    }
    
    renderDownloadList(filtered);
}

// 渲染下载列表
function renderDownloadList(literatures = allLiteratures) {
    const container = document.querySelector('.download-grid');
    if (!container) return;
    
    if (literatures.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">未找到匹配的文献</p>';
        return;
    }
    
    container.innerHTML = literatures.map(lit => createDownloadCard(lit)).join('');
    
    // 重新绑定复选框事件
    bindCheckboxEvents();
}

// 创建下载卡片
function createDownloadCard(lit) {
    const typeLabels = {
        'book': '书籍',
        'journal': '期刊论文',
        'thesis': '硕士论文'
    };
    
    const isChecked = selectedLiteratures.has(lit.id) ? 'checked' : '';
    
    return `
        <div class="download-card">
            <input type="checkbox" 
                   class="download-checkbox" 
                   data-id="${lit.id}" 
                   ${isChecked}
                   onchange="updateBatchCount()">
            <div class="download-info">
                <div class="download-title">${lit.title}</div>
                <div class="download-meta">
                    <span>📝 ${lit.author}</span>
                    ${lit.publisher ? `<span>🏢 ${lit.publisher}</span>` : ''}
                    ${lit.journalName ? `<span>📰 ${lit.journalName}</span>` : ''}
                    ${lit.university ? `<span>🎓 ${lit.university}</span>` : ''}
                    <span>📅 ${lit.publishYear}年</span>
                </div>
                <div class="download-file-info">
                    ${lit.file ? `
                        <span class="file-badge">${lit.file.format.toUpperCase()}</span>
                        <span>${lit.file.size}</span>
                        <span>📥 已下载 ${lit.file.downloadCount} 次</span>
                    ` : '<span style="color: #999;">文件未上传</span>'}
                </div>
            </div>
            <div class="download-actions">
                <button class="download-btn btn-download" 
                        onclick="downloadSingle(${lit.id})"
                        ${!lit.file ? 'disabled' : ''}>
                    下载文献
                </button>
                <button class="download-btn btn-view" 
                        onclick="viewDetail(${lit.id})">
                    查看详情
                </button>
            </div>
        </div>
    `;
}

// 绑定复选框事件
function bindCheckboxEvents() {
    const checkboxes = document.querySelectorAll('.download-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const id = parseInt(this.dataset.id);
            if (this.checked) {
                selectedLiteratures.add(id);
            } else {
                selectedLiteratures.delete(id);
            }
            updateBatchCount();
        });
    });
}

// 更新批量操作计数
function updateBatchCount() {
    const count = selectedLiteratures.size;
    const batchBtn = document.querySelector('.batch-actions .btn-primary:last-of-type');
    if (batchBtn) {
        batchBtn.textContent = `批量下载已选 (${count})`;
    }
}

// 全选
function selectAll() {
    const checkboxes = document.querySelectorAll('.download-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
        const id = parseInt(checkbox.dataset.id);
        selectedLiteratures.add(id);
    });
    updateBatchCount();
}

// 取消全选
function clearSelection() {
    const checkboxes = document.querySelectorAll('.download-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    selectedLiteratures.clear();
    updateBatchCount();
}

// 批量下载
function batchDownload() {
    if (selectedLiteratures.size === 0) {
        alert('请先选择要下载的文献');
        return;
    }
    
    const selectedLits = Array.from(selectedLiteratures)
        .map(id => allLiteratures.find(lit => lit.id === id))
        .filter(lit => lit && lit.file);
    
    if (selectedLits.length === 0) {
        alert('所选文献没有可下载的文件');
        return;
    }
    
    alert(`准备下载 ${selectedLits.length} 个文献：\n\n${selectedLits.map(lit => `- ${lit.title}`).join('\n')}\n\n注意：实际批量下载需要后端支持，建议使用ZIP打包。`);
    
    // 实际实现需要后端API
    // fetch('/api/batch-download', {
    //     method: 'POST',
    //     body: JSON.stringify({ ids: Array.from(selectedLiteratures) })
    // })
}

// 单个下载
function downloadSingle(id) {
    const lit = allLiteratures.find(l => l.id === id);
    if (!lit || !lit.file) {
        alert('文件不存在');
        return;
    }
    
    alert(`正在下载：${lit.title}\n\n文件信息：\n格式：${lit.file.format}\n大小：${lit.file.size}\n路径：${lit.file.path}\n\n注意：实际下载需要配置文件服务器`);
    
    // 实际下载
    // window.location.href = lit.file.path;
    
    // 更新下载次数（需要后端API）
    // updateDownloadCount(id);
}

// 导出引用格式
function exportReferences() {
    if (selectedLiteratures.size === 0) {
        alert('请先选择要导出引用格式的文献');
        return;
    }
    
    const citations = Array.from(selectedLiteratures)
        .map(id => {
            const lit = allLiteratures.find(l => l.id === id);
            return lit && lit.citation ? lit.citation.gbT7714 : '';
        })
        .filter(c => c)
        .join('\n\n');
    
    if (!citations) {
        alert('所选文献没有引用格式信息');
        return;
    }
    
    // 创建并下载文本文件
    const blob = new Blob([citations], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `references_${new Date().getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('引用格式已导出！');
}

// 查看详情
function viewDetail(id) {
    window.location.href = `literature-detail.html?id=${id}`;
}

// 导出到全局
window.selectAll = selectAll;
window.clearSelection = clearSelection;
window.batchDownload = batchDownload;
window.downloadSingle = downloadSingle;
window.exportReferences = exportReferences;
window.viewDetail = viewDetail;
window.updateBatchCount = updateBatchCount;