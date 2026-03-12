/**
 * Advanced Upload Module
 * Handles multi-file uploads, drag & drop, and the upload queue
 */

const Uploader = {
    queue: [],
    isUploading: false,

    init() {
        const uploadTrigger = document.getElementById('upload-trigger-btn');
        const fileInput = document.getElementById('file-input');
        const dropZone = document.getElementById('file-content-area');

        if (!uploadTrigger || !fileInput) return;

        uploadTrigger.onclick = () => fileInput.click();

        fileInput.onchange = (e) => {
            this.handleFiles(e.target.files);
            fileInput.value = ''; // Reset for same file re-upload
        };

        // Drag & Drop
        dropZone.ondragover = (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'var(--primary)';
            dropZone.style.background = 'rgba(99, 102, 241, 0.05)';
        };

        dropZone.ondragleave = () => {
            dropZone.style.borderColor = 'var(--border-color)';
            dropZone.style.background = 'transparent';
        };

        dropZone.ondrop = (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'var(--border-color)';
            dropZone.style.background = 'transparent';
            this.handleFiles(e.dataTransfer.files);
        };
    },

    handleFiles(files) {
        if (files.length === 0) return;

        document.getElementById('upload-queue').style.display = 'block';

        Array.from(files).forEach(file => {
            const uploadItem = {
                file: file,
                id: 'u_' + Date.now() + Math.random(),
                status: 'pending',
                progress: 0
            };
            this.queue.push(uploadItem);
            this.renderQueueItem(uploadItem);
        });

        this.processQueue();
    },

    renderQueueItem(item) {
        const container = document.getElementById('queue-list');
        const el = document.createElement('div');
        el.className = 'queue-item';
        el.id = item.id;
        el.innerHTML = `
            <i class="fas ${UI.getFileIcon(item.file.name)}"></i>
            <div class="info">
                <span class="name">${item.file.name}</span>
                <div class="queue-progress"><div class="progress-fill" style="width: 0%"></div></div>
            </div>
            <div class="status-icon"><i class="fas fa-spinner fa-spin" style="display:none;"></i></div>
        `;
        container.appendChild(el);
    },

    async processQueue() {
        if (this.isUploading) return;
        this.isUploading = true;

        while (this.queue.length > 0) {
            const next = this.queue.find(i => i.status === 'pending');
            if (!next) break;

            await this.uploadFile(next);
        }

        this.isUploading = false;
        showToast('تم اكتمال رفع جميع الملفات', 'success');
        
        // Auto-hide queue after a delay
        setTimeout(() => {
            document.getElementById('upload-queue').style.display = 'none';
            document.getElementById('queue-list').innerHTML = '';
        }, 3000);
    },

    uploadFile(item) {
        return new Promise((resolve, reject) => {
            item.status = 'uploading';
            const el = document.getElementById(item.id);
            const progressBar = el.querySelector('.progress-fill');
            const spinner = el.querySelector('.fa-spin');
            spinner.style.display = 'block';

            // Real Cloud Upload (using tmpfiles.org as in original script)
            const formData = new FormData();
            formData.append('file', item.file);

            const xhr = new XMLHttpRequest();
            xhr.open('POST', 'https://tmpfiles.org/api/v1/upload', true);

            xhr.upload.onprogress = (e) => {
                if (e.lengthComputable) {
                    const percent = (e.loaded / e.total) * 100;
                    item.progress = percent;
                    progressBar.style.width = percent + '%';
                }
            };

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    const response = JSON.parse(xhr.responseText);
                    const originalUrl = response.data.url;
                    const directUrl = originalUrl.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
                    
                    // Generate sharing link (logic from original script.js)
                    const baseUrl = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);
                    const downloadLink = `${baseUrl}download.html?n=${encodeURIComponent(item.file.name)}&s=${item.file.size}&url=${btoa(directUrl)}`;

                    // Save to VFS
                    VFS.addFile(UI.currentFolderId, {
                        name: item.file.name,
                        size: item.file.size,
                        type: item.file.type,
                        url: directUrl,
                        downloadLink: downloadLink
                    });

                    item.status = 'completed';
                    spinner.className = 'fas fa-check-circle';
                    spinner.style.color = 'var(--secondary)';
                    UI.renderAll();
                    resolve();
                } else {
                    item.status = 'error';
                    spinner.className = 'fas fa-exclamation-circle';
                    spinner.style.color = 'var(--accent)';
                    showToast(`فشل رفع ${item.file.name}`, 'error');
                    resolve(); // Continue with next file
                }
            };

            xhr.onerror = () => {
                item.status = 'error';
                resolve();
            };

            xhr.send(formData);
        });
    }
};

window.Uploader = Uploader;
