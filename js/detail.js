// ===================================
// 文献详情页面专用脚本
// ===================================

let currentLiterature = null;

document.addEventListener('DOMContentLoaded', async function() {
    // 获取URL参数中的文献ID
    const urlParams = new URLSearchParams(window.location.search);
    const literatureId = parseInt(urlParams.get('id'));
    
    if (!literatureId) {
        showError('未指定文献ID');
        return;
    }
    
    // 加载文献数据
    await loadLiteratureDetail(literatureId);
});

// 加载文献详情
async function loadLiteratureDetail(id) {
    try {
        const response = await fetch('../data/literature.json');
        const data = await response.json();
        currentLiterature = data.literatures.find(lit => lit.id === id);
        
        if (!currentLiterature) {
            showError('未找到该文献');
            return;
        }
        
        renderLiteratureDetail(currentLiterature);
        loadRelatedLiteratures(currentLiterature.relatedLiteratures, data.literatures);
    } catch (error) {
        console.error('加载失败:', error);
        showError('加载文献数据失败');
    }
}

// 渲染文献详情
function renderLiteratureDetail(lit) {
    // 更新页面标题
    document.title = `${lit.title} - 文献详情`;
    
    // 更新文献标题
    const titleElement = document.querySelector('.literature-title');
    if (titleElement) {
        titleElement.textContent = lit.title;
    }
    
    // 更新基本信息
    updateMetaInfo(lit);
    
    // 更新内容摘要
    updateAbstract(lit);
    
    // 更新研究价值
    updateResearchValue(lit);
    
    // 更新标签
    updateTags(lit);
    
    // 更新引用格式
    updateCitation(lit);
    
    // 更新研究阶段
    updateResearchStages(lit);
    
    // 更新文件信息
    updateFileInfo(lit);
}

// 更新基本信息
function updateMetaInfo(lit) {
    const metaInfo = document.querySelector('.meta-info');
    if (!metaInfo) return;
    
    const typeLabels = {
        'book': '书籍',
        'journal': '期刊论文',
        'thesis': '学位论文'
    };
    
    let html = '';
    
    html += `<div class="meta-row"><div class="meta-label">作者：</div><div class="meta-value">${lit.author}</div></div>`;
    
    if (lit.translator) {
        html += `<div class="meta-row"><div class="meta-label">译者：</div><div class="meta-value">${lit.translator}</div></div>`;
    }
    
    if (lit.publisher) {
        html += `<div class="meta-row"><div class="meta-label">出版社：</div><div class="meta-value">${lit.publisher}</div></div>`;
    }
    
    if (lit.journalName) {
        html += `<div class="meta-row"><div class="meta-label">期刊：</div><div class="meta-value">${lit.journalName}</div></div>`;
        if (lit.issue) {
            html += `<div class="meta-row"><div class="meta-label">期号：</div><div class="meta-value">${lit.issue}</div></div>`;
        }
        if (lit.pages) {
            html += `<div class="meta-row"><div class="meta-label">页码：</div><div class="meta-value">${lit.pages}</div></div>`;
        }
    }
    
    if (lit.university) {
        html += `<div class="meta-row"><div class="meta-label">学校：</div><div class="meta-value">${lit.university}</div></div>`;
        if (lit.degree) {
            html += `<div class="meta-row"><div class="meta-label">学位：</div><div class="meta-value">${lit.degree}</div></div>`;
        }
    }
    
    html += `<div class="meta-row"><div class="meta-label">出版年份：</div><div class="meta-value">${lit.publishYear}年</div></div>`;
    
    if (lit.isbn) {
        html += `<div class="meta-row"><div class="meta-label">ISBN：</div><div class="meta-value">${lit.isbn}</div></div>`;
    }
    
    html += `<div class="meta-row"><div class="meta-label">文献类型：</div><div class="meta-value">${typeLabels[lit.type]}</div></div>`;
    
    metaInfo.innerHTML = html;
}

// 更新内容摘要
function updateAbstract(lit) {
    const abstractElement = document.querySelector('.section-content');
    if (abstractElement) {
        abstractElement.innerHTML = `
            <p>${lit.abstract}</p>
            ${lit.disasterContent ? `<p style="margin-top: 1rem;"><strong>灾害相关内容：</strong>${lit.disasterContent}</p>` : ''}
        `;
    }
}

// 更新研究价值
function updateResearchValue(lit) {
    const valueSection = document.querySelectorAll('.section')[1];
    if (!valueSection) return;
    
    const content = valueSection.querySelector('.section-content');
    if (!content) return;
    
    let html = '';
    
    if (lit.researchValue.theory) {
        html += '<p><strong>理论支撑价值：</strong>为课题研究提供理论框架和方法论指导。</p>';
    }
    
    if (lit.researchValue.history) {
        html += '<p style="margin-top: 1rem;"><strong>史料支撑价值：</strong>提供重要历史文献和案例材料。</p>';
    }
    
    if (lit.researchValue.method) {
        html += '<p style="margin-top: 1rem;"><strong>方法参考价值：</strong>为研究方法和调查技术提供参考。</p>';
    }
    
    content.innerHTML = html;
}

// 更新标签
function updateTags(lit) {
    const tagsContainer = document.querySelector('.tags-container');
    if (!tagsContainer) return;
    
    let html = '';
    
    if (lit.ethnic) {
        lit.ethnic.forEach(e => {
            html += `<span class="tag tag-ethnic">${e}</span>`;
        });
    }
    
    const typeLabels = {
        'book': '书籍',
        'journal': '期刊论文',
        'thesis': '学位论文'
    };
    html += `<span class="tag tag-type">${typeLabels[lit.type]}</span>`;
    
    if (lit.theme) {
        lit.theme.forEach(t => {
            html += `<span class="tag tag-theme">${t}</span>`;
        });
    }
    
    if (lit.researchValue.theory) html += '<span class="tag tag-value">理论支撑</span>';
    if (lit.researchValue.history) html += '<span class="tag tag-value">史料支撑</span>';
    if (lit.researchValue.method) html += '<span class="tag tag-value">方法参考</span>';
    
    tagsContainer.innerHTML = html;
}

// 更新引用格式
function updateCitation(lit) {
    const citationBox = document.getElementById('citationText');
    if (citationBox && lit.citation) {
        citationBox.textContent = lit.citation.gbT7714;
    }
}

// 更新研究阶段
function updateResearchStages(lit) {
    const stagesContainer = document.querySelector('.research-stage');
    if (!stagesContainer || !lit.researchStage) return;
    
    const stageLabels = {
        '文献收集阶段': '梳理灾害叙事谱系',
        '田野调查阶段': '寻找活态传承案例',
        '数据分析阶段': '构建文学集框架'
    };
    
    const html = lit.researchStage.map(stage => `
        <div class="stage-item">
            <span class="stage-icon">✓</span>
            ${stage}：${stageLabels[stage] || '支持课题研究'}
        </div>
    `).join('');
    
    stagesContainer.innerHTML = html;
}

// 更新文件信息
function updateFileInfo(lit) {
    // 如果有文件信息，可以在这里添加下载次数等信息
    if (lit.file) {
        console.log('文件信息:', lit.file);
    }
}

// 加载相关文献
function loadRelatedLiteratures(relatedIds, allLiteratures) {
    const relatedList = document.querySelector('.related-list');
    if (!relatedList || !relatedIds) return;
    
    const relatedLits = relatedIds
        .map(id => allLiteratures.find(lit => lit.id === id))
        .filter(lit => lit !== undefined);
    
    if (relatedLits.length === 0) {
        relatedList.innerHTML = '<p style="color: #999; padding: 1rem;">暂无相关文献</p>';
        return;
    }
    
    const html = relatedLits.map(lit => `
        <li class="related-item">
            <a href="literature-detail.html?id=${lit.id}">${lit.title}</a>
        </li>
    `).join('');
    
    relatedList.innerHTML = html;
}

// 显示错误信息
function showError(message) {
    const container = document.querySelector('.container');
    if (container) {
        container.innerHTML = `
            <div style="text-align: center; padding: 4rem;">
                <h2 style="color: var(--primary-color);">😔 ${message}</h2>
                <p style="margin-top: 1rem; color: #666;">请返回<a href="literature-search.html" style="color: var(--primary-color);">文献检索</a>页面</p>
            </div>
        `;
    }
}

// 下载文献
function downloadLiterature() {
    if (currentLiterature && currentLiterature.file) {
        alert(`正在下载：${currentLiterature.title}\n\n文件：${currentLiterature.file.path}\n大小：${currentLiterature.file.size}\n\n注意：需要配置实际的文件服务器`);
        // 实际下载
        // window.location.href = currentLiterature.file.path;
    }
}

// 复制引用格式
function copyReference() {
    const citationText = document.getElementById('citationText');
    if (citationText) {
        navigator.clipboard.writeText(citationText.textContent).then(() => {
            alert('引用格式已复制到剪贴板！');
        });
    }
}

// 添加到收藏
function addToCollection() {
    alert('已添加到收藏！\n\n注意：此功能需要实现用户系统和数据库存储');
}

// 分享链接
function shareLiterature() {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
        alert('文献链接已复制到剪贴板！');
    });
}

// 复制引用格式
function copyCitation() {
    copyReference();
}

// 导出到全局
window.downloadLiterature = downloadLiterature;
window.copyReference = copyReference;
window.copyCitation = copyCitation;
window.addToCollection = addToCollection;
window.shareLiterature = shareLiterature;