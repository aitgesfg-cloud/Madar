/**
 * UI Management Module
 * Handles rendering of files, folders, breadcrumbs, and common UI elements
 */

const UI = {
    currentFolderId: 'root',
    currentCategory: 'all', // 'all', 'photos', 'docs', 'recent', 'shared', 'trash'
    viewMode: 'grid', // 'grid' or 'list'

    init() {
        this.renderAll();
        this.bindGlobalEvents();
    },

    bindGlobalEvents() {
        // Theme toggle
        const themeBtn = document.getElementById('theme-toggle');
        if (themeBtn) {
            themeBtn.onclick = () => {
                const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
                const next = isDark ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', next);
                localStorage.setItem('theme', next);
                themeBtn.innerHTML = next === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
            };
        }

        // Search
        const searchInput = document.getElementById('file-search');
        if (searchInput) {
            searchInput.oninput = (e) => {
                this.renderAll(e.target.value);
            };
        }

        // View toggle
        document.getElementById('grid-view-btn').onclick = () => {
            this.viewMode = 'grid';
            this.renderAll();
        };
        document.getElementById('list-view-btn').onclick = () => {
            this.viewMode = 'list';
            this.renderAll();
        };

        // Create Folder
        document.getElementById('create-folder-btn').onclick = () => {
             const name = prompt('أدخل اسم المجلد الجديد:');
             if (name) {
                 VFS.createFolder(this.currentFolderId, name);
                 this.renderAll();
                 showToast('تم إنشاء المجلد بنجاح', 'success');
             }
        };

        // Sidebar navigation
        document.querySelectorAll('.sidebar .nav-item').forEach(btn => {
            btn.onclick = (e) => {
                e.preventDefault();
                const view = btn.dataset.view;
                if (view) {
                    this.currentCategory = view;
                    this.renderAll();
                    
                    // Update active state
                    document.querySelectorAll('.sidebar .nav-item').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                }
            };
        });

        // Context menu close
        window.onclick = () => {
            document.getElementById('context-menu').style.display = 'none';
        };
    },

    renderAll(searchQuery = '') {
        const root = VFS.init();
        const currentFolder = VFS.findNode(root, this.currentFolderId);
        
        if (!currentFolder) return;

        // Skeleton Screen Simulation
        const container = document.getElementById('file-content-area');
        if (container && !searchQuery) {
            container.innerHTML = `
                <div class="skeleton" style="height: 160px; border-radius: 12px;"></div>
                <div class="skeleton" style="height: 160px; border-radius: 12px;"></div>
                <div class="skeleton" style="height: 160px; border-radius: 12px;"></div>
                <div class="skeleton" style="height: 160px; border-radius: 12px;"></div>
            `;
        }

        setTimeout(() => {
            this.renderBreadcrumbs(root);
            this.renderFileList(currentFolder.children, searchQuery);
            this.updateStats(root);
        }, searchQuery ? 0 : 400); // Only simulate on full navigation
    },

    renderBreadcrumbs(root) {
        const breadcrumbs = VFS.getBredcrumbs(root, this.currentFolderId);
        const container = document.getElementById('breadcrumbs');
        container.innerHTML = '';
        
        breadcrumbs.forEach((crumb, index) => {
            const span = document.createElement('span');
            span.className = `breadcrumb-item ${index === breadcrumbs.length - 1 ? 'active' : ''}`;
            span.textContent = crumb.name;
            span.onclick = () => {
                this.currentFolderId = crumb.id;
                this.renderAll();
            };
            container.appendChild(span);

            if (index < breadcrumbs.length - 1) {
                const sep = document.createElement('span');
                sep.className = 'breadcrumb-separator';
                sep.textContent = '/';
                container.appendChild(sep);
            }
        });
    },

    renderFileList(items, searchQuery = '') {
        const container = document.getElementById('file-content-area');
        container.className = this.viewMode === 'grid' ? 'file-grid' : 'file-list';
        container.innerHTML = '';

        let filtered = items;

        // Apply Search
        if (searchQuery) {
            filtered = filtered.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        // Apply Category Filtering
        if (this.currentCategory !== 'all') {
            if (this.currentCategory === 'photos') {
                filtered = filtered.filter(i => i.type === 'file' && ['jpg', 'png', 'jpeg', 'gif'].includes(i.name.split('.').pop().toLowerCase()));
            } else if (this.currentCategory === 'docs') {
                filtered = filtered.filter(i => i.type === 'file' && ['pdf', 'doc', 'docx', 'txt'].includes(i.name.split('.').pop().toLowerCase()));
            } else if (this.currentCategory === 'videos') {
                filtered = filtered.filter(i => i.type === 'file' && ['mp4', 'avi', 'mkv', 'mov'].includes(i.name.split('.').pop().toLowerCase()));
            } else if (this.currentCategory === 'recent') {
                // Last 24 hours
                const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
                filtered = filtered.filter(i => i.createdAt > dayAgo);
            }
        }

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1;">
                    <div class="empty-state-icon">📂</div>
                    <h3>لا توجد ملفات</h3>
                    <p>قم برفع ملفاتك أو إنشاء مجلدات جديدة.</p>
                </div>
            `;
            return;
        }

        if (this.viewMode === 'list') {
            const header = document.createElement('div');
            header.className = 'list-header';
            header.innerHTML = `
                <div>الاسم</div>
                <div>تاريخ الإضافة</div>
                <div>الحجم</div>
                <div>الإجراءات</div>
            `;
            container.appendChild(header);
        }

        filtered.forEach(item => {
            const el = this.createFileElement(item);
            container.appendChild(el);
        });
    },

    createFileElement(item) {
        const isFolder = item.type === 'folder';
        const icon = isFolder ? 'fa-folder' : this.getFileIcon(item.name);
        
        if (this.viewMode === 'grid') {
            const div = document.createElement('div');
            div.className = 'file-card';
            div.innerHTML = `
                <i class="fas ${icon} icon" style="color: ${isFolder ? '#f59e0b' : 'var(--primary)'}"></i>
                <span class="name" title="${item.name}">${item.name}</span>
                <span class="size">${isFolder ? item.children.length + ' عناصر' : formatFileSize(item.size)}</span>
            `;
            div.ondblclick = () => {
                if (isFolder) {
                    this.currentFolderId = item.id;
                    this.renderAll();
                } else {
                    this.previewFile(item);
                }
            };
            div.oncontextmenu = (e) => this.showContextMenu(e, item);
            return div;
        } else {
            const row = document.createElement('div');
            row.className = 'file-row';
            row.innerHTML = `
                <div class="name-col"><i class="fas ${icon}" style="color: ${isFolder ? '#f59e0b' : 'var(--primary)'}"></i> ${item.name}</div>
                <div class="date-col">${new Date(item.createdAt).toLocaleDateString('ar')}</div>
                <div class="size-col">${isFolder ? '-' : formatFileSize(item.size)}</div>
                <div class="actions-col"><i class="fas fa-ellipsis-v"></i></div>
            `;
            row.ondblclick = () => {
                if (isFolder) {
                    this.currentFolderId = item.id;
                    this.renderAll();
                } else {
                    this.previewFile(item);
                }
            };
            row.oncontextmenu = (e) => this.showContextMenu(e, item);
            return row;
        }
    },

    getFileIcon(name) {
        const ext = name.split('.').pop().toLowerCase();
        const map = {
            'png': 'fa-file-image', 'jpg': 'fa-file-image', 'jpeg': 'fa-file-image',
            'pdf': 'fa-file-pdf', 'doc': 'fa-file-word', 'docx': 'fa-file-word',
            'zip': 'fa-file-zipper', 'rar': 'fa-file-zipper',
            'mp4': 'fa-file-video', 'avi': 'fa-file-video'
        };
        return map[ext] || 'fa-file';
    },

    showContextMenu(e, item) {
        e.preventDefault();
        const menu = document.getElementById('context-menu');
        menu.style.display = 'block';
        menu.style.left = e.pageX + 'px';
        menu.style.top = e.pageY + 'px';

        // Bind actions
        document.getElementById('ctx-open').onclick = () => {
            if (item.type === 'folder') {
                this.currentFolderId = item.id;
                this.renderAll();
            } else {
                this.previewFile(item);
            }
        };
        
        document.getElementById('ctx-delete').onclick = () => {
            if (confirm('هل أنت متأكد من الحذف؟')) {
                VFS.deleteNode(item.id);
                this.renderAll();
                showToast('تم الحذف بنجاح', 'success');
            }
        };

        document.getElementById('ctx-rename').onclick = () => {
            const name = prompt('الأسم الجديد:', item.name);
            if (name) {
                VFS.renameNode(item.id, name);
                this.renderAll();
            }
        };

        document.getElementById('ctx-share').onclick = () => {
            if (item.type === 'file') {
                navigator.clipboard.writeText(item.downloadLink);
                showToast('تم نسخ رابط المشاركة', 'success');
            } else {
                showToast('لا يمكن مشاركة المجلدات حالياً', 'info');
            }
        };

        document.getElementById('ctx-move').onclick = () => {
            const root = VFS.init();
            const folders = VFS.getFolders(root).filter(f => f.id !== item.id);
            
            const modal = document.getElementById('modal-overlay');
            const body = document.getElementById('modal-body');
            const title = document.getElementById('modal-title');
            const footer = document.getElementById('modal-footer');

            title.textContent = `نقل ${item.name} إلى...`;
            modal.style.display = 'flex';

            let html = '<div class="folder-select-list" style="max-height: 300px; overflow-y:auto;">';
            folders.forEach(f => {
                html += `<div class="menu-item" onclick="VFS.moveNode('${item.id}', '${f.id}'); UI.renderAll(); UI.closeModal(); showToast('تم النقل بنجاح','success');"><i class="fas fa-folder"></i> ${f.name}</div>`;
            });
            html += '</div>';
            body.innerHTML = html;
            footer.innerHTML = ''; // Actions handled inside body for simplicity
            document.getElementById('modal-close').onclick = () => this.closeModal();
        };
    },

    closeModal() {
        document.getElementById('modal-overlay').style.display = 'none';
    },

    updateStats(root) {
        const countFiles = (node) => {
            let count = node.type === 'file' ? 1 : 0;
            if (node.children) {
                node.children.forEach(c => count += countFiles(c));
            }
            return count;
        };

        const totalFiles = countFiles(root);
        document.getElementById('stat-files-count').textContent = totalFiles;
        
        // Storage simulation
        const totalSize = 5120; // 5GB in MB for UI
        const usedSize = (totalFiles * 2.5); // Simulation
        document.getElementById('stat-storage-used').textContent = usedSize.toFixed(1) + ' MB';
    },

    previewFile(file) {
        // Logic for Image, PDF, Video preview in modal
        const modal = document.getElementById('modal-overlay');
        const body = document.getElementById('modal-body');
        const title = document.getElementById('modal-title');
        const footer = document.getElementById('modal-footer');

        title.textContent = file.name;
        modal.style.display = 'flex';

        const ext = file.name.split('.').pop().toLowerCase();
        if (['jpg', 'png', 'jpeg', 'gif'].includes(ext)) {
            body.innerHTML = `<img src="${file.url}" style="max-width:100%; border-radius:8px;">`;
        } else if (ext === 'pdf') {
            body.innerHTML = `<iframe src="${file.url}" style="width:100%; height:400px; border:none;"></iframe>`;
        } else {
            body.innerHTML = `<div style="text-align:center; padding:40px;"><i class="fas fa-file-alt" style="font-size:64px; opacity:0.2;"></i><p>المعاينة غير متاحة لهذا النوع</p></div>`;
        }

        footer.innerHTML = `<button class="toolbar-btn primary" onclick="window.open('${file.url}')">تحميل مباشر</button>`;
        
        document.getElementById('modal-close').onclick = () => modal.style.display = 'none';
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    }
};

window.UI = UI;
window.formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + units[i];
};
